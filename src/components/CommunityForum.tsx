/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Send, Plus, X, ArrowLeft } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { format, parseISO } from 'date-fns';
import { Post } from '../types';
import { EmptyState } from './EmptyState';

export const CommunityForum = () => {
  const { user, posts, pregnancyInfo, addPost, likePost, addComment } = usePregnancy();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [activePostForComments, setActivePostForComments] = useState<Post | null>(null);
  const [newCommentContent, setNewCommentContent] = useState('');

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const birthClubName = pregnancyInfo ? `${format(pregnancyInfo.dueDate, lang === 'kn' ? 'MMMM yyyy' : 'MMMM yyyy')} Club` : 'Birth Club';
  const birthClubNameDisplay = pregnancyInfo ? t(`${format(pregnancyInfo.dueDate, 'MMMM yyyy')} Club`, `${format(pregnancyInfo.dueDate, 'MMMM yyyy')} ಕ್ಲಬ್`) : t('Birth Club', 'ಜನ್ಮ ಕ್ಲಬ್');

  const handleCreatePost = () => {
    if (newPostContent.trim()) {
      addPost(newPostContent.trim());
      setNewPostContent('');
      setShowCreateModal(false);
    }
  };

  const handleAddComment = (postId: string) => {
    if (newCommentContent.trim()) {
      addComment(postId, newCommentContent.trim());
      setNewCommentContent('');
    }
  };

  // Mock initial posts if empty for UX
  const displayPosts = posts.length > 0 ? posts : [
    {
      id: 'mock-1',
      userId: 'user-a',
      userName: 'Sarah M.',
      content: lang === 'kn' ? 'ಯಾರಾದರೂ ತಮ್ಮ ಮಗುವಿನ ಕೋಣೆಯನ್ನು ಅಲಂಕರಿಸಲು ಪ್ರಾರಂಭಿಸಿದ್ದೀರಾ?' : 'Has anyone started decorating their nursery yet? I am looking for gender-neutral themes!',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      likes: 12,
      comments: [
        { id: 'c1', userId: 'user-b', userName: 'Emily R.', content: lang === 'kn' ? 'ನಾನು ಕಾಡಿನ ಥೀಮ್ ಮಾಡಿದ್ದೇನೆ!' : 'I am doing a sage green forest theme! It is so calming.', timestamp: new Date().toISOString() }
      ],
      clubId: birthClubName
    },
    {
      id: 'mock-2',
      userId: 'user-c',
      userName: 'Jessica K.',
      content: lang === 'kn' ? 'ಈಗಷ್ಟೇ 20 ವಾರಗಳು ಪೂರ್ಣವಾಗಿವೆ! ಸ್ಕ್ಯಾನ್ ಅದ್ಭುತವಾಗಿತ್ತು.' : 'Just reached 20 weeks! The anatomy scan was so amazing. We saw the baby yawning 🥺',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      likes: 45,
      comments: [],
      clubId: birthClubName
    }
  ];

  const filteredPosts = displayPosts.filter(p => p.clubId === birthClubName || p.id.startsWith('mock-'));

  if (activePostForComments) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed inset-0 bg-white z-[80] flex flex-col"
      >
        <div className="p-6 flex items-center gap-4 border-b border-gray-50">
          <button onClick={() => setActivePostForComments(null)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
            <ArrowLeft size={20} />
          </button>
          <h2 className="font-serif text-xl">{t('Comments', 'ಕಾಮೆಂಟ್‌ಗಳು')}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="soft-card bg-brand-blue/5 border-none">
            <div className="flex gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-brand-pink/20 flex items-center justify-center text-brand-pink font-bold">
                {activePostForComments.userName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">{activePostForComments.userName}</p>
                <p className="text-[10px] text-gray-400">{format(parseISO(activePostForComments.timestamp), 'MMM d, h:mm a')}</p>
              </div>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{activePostForComments.content}</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">{t('Replies', 'ಪ್ರತಿಕ್ರಿಯೆಗಳು')} ({activePostForComments.comments.length})</h3>
            {activePostForComments.comments.map(comment => (
              <div key={comment.id} className="flex gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">
                  {comment.userName.charAt(0)}
                </div>
                <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                  <p className="text-xs font-bold text-gray-800 mb-1">{comment.userName}</p>
                  <p className="text-sm text-gray-600">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-gray-50 pb-10">
          <div className="flex gap-2 bg-gray-50 rounded-full px-6 py-2 items-center">
            <input 
              value={newCommentContent}
              onChange={(e) => setNewCommentContent(e.target.value)}
              placeholder={t("Add a comment...", "ಕಾಮೆಂಟ್ ಸೇರಿಸಿ...")}
              className="flex-1 bg-transparent py-3 text-sm focus:outline-none"
            />
            <button 
              onClick={() => handleAddComment(activePostForComments.id)}
              disabled={!newCommentContent.trim()}
              className="w-8 h-8 rounded-full bg-brand-pink text-white flex items-center justify-center disabled:opacity-30"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-brand-bg">
      {/* Header Area */}
      <div className="bg-white rounded-b-[40px] shadow-sm p-8 pt-12">
        <h2 className="font-serif text-3xl text-gray-800 mb-2 leading-tight">{t('Your Birth Club', 'ನಿಮ್ಮ ಜನ್ಮ ಕ್ಲಬ್')}</h2>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-pink/10 rounded-full text-brand-pink text-xs font-bold uppercase tracking-wider">
          <Heart size={14} fill="currentColor" />
          {birthClubNameDisplay}
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-32">
        {filteredPosts.map((post) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={post.id} 
            className="soft-card bg-white shadow-md border-none"
          >
            <div className="flex gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink text-xl font-bold">
                {post.userName.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-gray-800">{post.userName}</h4>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {format(parseISO(post.timestamp), 'MMM d, h:mm a')}
                  </span>
                </div>
                <p className="text-[10px] text-brand-pink/60 font-bold uppercase tracking-widest">{post.clubId === birthClubName ? birthClubNameDisplay : post.clubId}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-6 font-medium">
              {post.content}
            </p>

            <div className="flex gap-4 pt-4 border-t border-gray-50">
              <button 
                onClick={() => likePost(post.id)}
                className="flex items-center gap-2 text-gray-400 hover:text-brand-pink transition-colors"
              >
                <div className={`p-2 rounded-full ${post.likes > 0 ? 'bg-brand-pink/10 text-brand-pink' : 'bg-gray-50'}`}>
                  <Heart size={16} fill={post.likes > 0 ? "currentColor" : "none"} />
                </div>
                <span className="text-xs font-bold">{post.likes}</span>
              </button>

              <button 
                onClick={() => setActivePostForComments(post as Post)}
                className="flex items-center gap-2 text-gray-400 hover:text-brand-blue transition-colors"
              >
                <div className="p-2 rounded-full bg-gray-50">
                  <MessageCircle size={16} />
                </div>
                <span className="text-xs font-bold">{post.comments.length}</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-brand-pink rounded-full text-white shadow-2xl shadow-brand-pink/40 flex items-center justify-center active:scale-90 transition-transform z-50"
      >
        <Plus size={32} />
      </button>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full bg-white rounded-t-[40px] p-8 pb-12"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-serif text-2xl">{t('Create Post', 'ಪೋಸ್ಟ್ ರಚಿಸಿ')}</h3>
                <button onClick={() => setShowCreateModal(false)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                  <X size={20} />
                </button>
              </div>

              <textarea 
                autoFocus
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={t("What's on your mind, Mama?", "ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿ ಏನಿದೆ?")}
                className="w-full bg-gray-50 border border-transparent rounded-3xl p-6 min-h-[160px] focus:bg-white focus:border-brand-pink/20 focus:outline-none transition-all font-medium text-gray-700 text-lg mb-8"
              />

              <button 
                onClick={handleCreatePost}
                disabled={!newPostContent.trim()}
                className="w-full bg-brand-pink text-white font-bold py-5 rounded-[32px] text-lg shadow-xl shadow-brand-pink/30 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                <Send size={24} />
                {t(`Post to ${birthClubNameDisplay}`, `${birthClubNameDisplay} ಗೆ ಪೋಸ್ಟ್ ಮಾಡಿ`)}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
