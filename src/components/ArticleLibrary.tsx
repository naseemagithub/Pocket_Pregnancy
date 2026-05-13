/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Bookmark, Clock, ChevronRight, Search, Sparkles, Filter, X, Play } from 'lucide-react';
import { ArticleService } from '../services/ArticleService';
import { VideoService } from '../services/VideoService';
import { usePregnancy } from '../context/PregnancyContext';
import { Article, Video } from '../types';

export const ArticleLibrary = ({ 
  onBack, 
  initialVideo,
  onVideoClear
}: { 
  onBack: () => void, 
  initialVideo?: Video,
  onVideoClear?: () => void
}) => {
  const { user, toggleBookmark } = usePregnancy();
  const [activeTab, setActiveTab] = useState<'articles' | 'videos'>(initialVideo ? 'videos' : 'articles');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(initialVideo || null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialVideo) {
      setActiveTab('videos');
      setSelectedVideo(initialVideo);
      // We don't clear it immediately so it stays selected
    }
  }, [initialVideo]);

  const closeVideoPlayer = () => {
    setSelectedVideo(null);
    if (onVideoClear) onVideoClear();
  };
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const categories = ArticleService.CATEGORIES;
  
  useEffect(() => {
    const fetchVideos = async () => {
      setIsLoadingVideos(true);
      
      let finalQuery = searchQuery;
      if (selectedCategory) {
        const cat = categories.find(c => c.id === selectedCategory);
        if (cat) {
          finalQuery = `${t('pregnancy', 'ಗರ್ಭಧಾರಣೆ')} ${cat.name} ${searchQuery}`.trim();
        }
      }
      
      if (!finalQuery) {
        finalQuery = t('pregnancy tips', 'ಗರ್ಭಧಾರಣೆಯ ಸಲಹೆಗಳು');
      }

      const results = await VideoService.searchVideos(finalQuery, selectedCategory || 'health');
      setVideos(results);
      setIsLoadingVideos(false);
    };
    
    if (activeTab === 'videos') {
      fetchVideos();
    }
  }, [activeTab, searchQuery, selectedCategory]);
  
  const filteredArticles = useMemo(() => {
    let result = ArticleService.ARTICLES;
    
    if (selectedCategory) {
      result = result.filter(a => a.category === selectedCategory);
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => 
        (a.title.toLowerCase().includes(q)) || 
        (a.title_kn?.toLowerCase().includes(q)) ||
        (a.content.toLowerCase().includes(q))
      );
    }
    
    return result;
  }, [selectedCategory, searchQuery]);

  const featuredArticle = useMemo(() => {
    // Just pick the first one for now as "featured"
    return filteredArticles[0];
  }, [filteredArticles]);

  const isBookmarked = (id: string) => user?.bookmarkedArticles?.includes(id);

  const getArticleTitle = (article: Article) => lang === 'kn' ? (article.title_kn || article.title) : article.title;
  const getVideoTitle = (video: Video) => lang === 'kn' ? (video.title_kn || video.title) : video.title;
  const getArticleContent = (article: Article) => lang === 'kn' ? (article.content_kn || article.content) : article.content;
  const getCategoryName = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    return lang === 'kn' ? (cat?.name_kn || cat?.name) : cat?.name;
  };

  if (selectedVideo) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
      >
        <button 
          onClick={closeVideoPlayer}
          className="absolute top-8 right-8 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white"
        >
          <X size={24} />
        </button>
        
        <div className="w-full aspect-video max-w-4xl rounded-3xl overflow-hidden shadow-2xl">
          <iframe 
            width="100%" 
            height="100%" 
            src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1`} 
            title={selectedVideo.title}
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
          />
        </div>
        
        <div className="mt-8 text-center max-w-2xl">
          <h3 className="text-white text-2xl font-serif mb-2">{getVideoTitle(selectedVideo)}</h3>
          <p className="text-gray-400 text-sm">{t('Educational Video Content', 'ಶೈಕ್ಷಣಿಕ ವಿಡಿಯೋ ಕಂಟೆಂಟ್')}</p>
        </div>
      </motion.div>
    );
  }

  if (selectedArticle) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed inset-0 bg-white z-[70] flex flex-col"
      >
        <div className="relative h-[40vh]">
          <img src={selectedArticle.imageUrl} alt={selectedArticle.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/30" />
          <div className="absolute inset-x-0 top-0 p-6 flex justify-between items-start">
            <button onClick={() => setSelectedArticle(null)} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-lg">
              <ArrowLeft size={24} />
            </button>
            <button 
              onClick={() => toggleBookmark(selectedArticle.id)} 
              className={`w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg transition-all ${isBookmarked(selectedArticle.id) ? 'bg-brand-pink text-white' : 'bg-white/20 text-white'}`}
            >
              <Bookmark size={20} fill={isBookmarked(selectedArticle.id) ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-t-[40px] -mt-12 relative z-10 p-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-brand-pink/10 text-brand-pink text-[10px] font-black uppercase tracking-widest rounded-full">
                {getCategoryName(selectedArticle.category)}
              </span>
              <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                <Clock size={12} className="text-gray-300" />
                <span>{selectedArticle.readTime} read</span>
              </div>
            </div>

            <h2 className="font-serif text-3xl mb-8 text-gray-900 leading-tight">
              {getArticleTitle(selectedArticle)}
            </h2>

            <div className="prose prose-pink max-w-none text-gray-600 leading-relaxed text-base space-y-6">
              {getArticleContent(selectedArticle).split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            
            <div className="mt-16 p-8 bg-brand-bg rounded-[32px] border border-brand-pink/5 relative overflow-hidden">
              <Sparkles className="absolute top-4 right-4 text-brand-pink/20" size={48} />
              <h4 className="font-serif text-xl mb-3 text-gray-800">{t('Expert Tip', 'ತಜ್ಞರ ಸಲಹೆ')}</h4>
              <p className="text-sm text-gray-500 leading-relaxed italic">
                {t('This educational content is reviewed by certified prenatal specialists to give you the most accurate daily guidance.', 
                   'ಈ ಶೈಕ್ಷಣಿಕ ವಿಷಯವನ್ನು प्रमाणित ಪೂರ್ವ ಪ್ರಸವ ತಜ್ಞರು ಪರಿಶೀಲಿಸಿದ್ದಾರೆ, ಇದು ನಿಮಗೆ ಪ್ರತಿದಿನದ ಸರಿಯಾದ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ.')}
              </p>
            </div>

            <div className="h-24" /> {/* Spacer */}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-brand-bg z-[60] flex flex-col pt-12 overflow-hidden"
    >
      {/* Header Area */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 bg-white rounded-full shadow-sm">
              <ArrowLeft size={24} />
            </button>
            <h2 className="font-serif text-3xl text-gray-900">{t('Discovery', 'ಅನ್ವೇಷಣೆ')}</h2>
          </div>
          <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400">
            <Filter size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative group mb-6">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-pink transition-colors" size={20} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === 'articles' ? t('Search articles, tips, guides...', 'ಲೇಖನಗಳು, ಸಲಹೆಗಳು, ಮಾರ್ಗದರ್ಶಿಗಳನ್ನು ಹುಡುಕಿ...') : t('Search pregnancy videos...', 'ಗರ್ಭಧಾರಣೆಯ ವಿಡಿಯೋಗಳನ್ನು ಹುಡುಕಿ...')}
            className="w-full bg-white border border-transparent focus:border-brand-pink/30 rounded-full py-4 pl-14 pr-12 text-sm font-medium text-gray-600 focus:outline-none shadow-sm transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 p-1"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-2xl mb-2">
          <button 
            onClick={() => setActiveTab('articles')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'articles' ? 'bg-white text-gray-900 shadow-md' : 'text-gray-400'}`}
          >
            {t('Articles', 'ಲೇಖನಗಳು')}
          </button>
          <button 
            onClick={() => setActiveTab('videos')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'videos' ? 'bg-white text-gray-900 shadow-md' : 'text-gray-400'}`}
          >
            <Play size={14} fill={activeTab === 'videos' ? 'currentColor' : 'none'} />
            {t('Videos', 'ವಿಡಿಯೋಗಳು')}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        {/* Categories Scroller */}
        <div className="px-6 mb-10 overflow-x-auto no-scrollbar flex gap-3">
          <button 
            onClick={() => setSelectedCategory(null)}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${selectedCategory === null ? 'bg-brand-pink-dark text-white border-brand-pink-dark shadow-xl shadow-brand-pink/20' : 'bg-white text-gray-400 border-white'}`}
          >
            {t('All', 'ಎಲ್ಲಾ')}
          </button>
          {categories.map((cat) => (
            <button 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap flex items-center gap-2 transition-all border ${selectedCategory === cat.id ? 'bg-brand-pink-dark text-white border-brand-pink-dark shadow-xl shadow-brand-pink/20' : 'bg-white text-gray-400 border-white'}`}
            >
              <span>{cat.icon}</span>
              <span>{lang === 'kn' ? (cat.name_kn || cat.name) : cat.name}</span>
            </button>
          ))}
        </div>

        <div className="px-6 space-y-10">
          {activeTab === 'articles' ? (
            <>
              {/* Featured Article - only show if no search */}
              {!searchQuery && !selectedCategory && featuredArticle && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{t('Weekly Highlights', 'ವಾರದ ಮುಖ್ಯಾಂಶಗಳು')}</h3>
                  </div>
                  <motion.div 
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedArticle(featuredArticle)}
                    className="relative h-80 rounded-[40px] overflow-hidden shadow-2xl shadow-brand-pink/10 cursor-pointer group"
                  >
                    <img 
                      src={featuredArticle.imageUrl} 
                      alt={featuredArticle.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/20 to-transparent" />
                    <div className="absolute top-6 left-6 ring-1 ring-white/30 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[8px] font-black text-white uppercase tracking-widest">
                      Featured Article
                    </div>
                    <div className="absolute bottom-8 left-8 right-8">
                      <span className="text-brand-pink text-[9px] font-black uppercase tracking-[0.2em] mb-2 block">
                        {getCategoryName(featuredArticle.category)}
                      </span>
                      <h4 className="text-white font-serif text-2xl leading-tight mb-4">
                        {getArticleTitle(featuredArticle)}
                      </h4>
                      <div className="flex items-center gap-4 text-white/60 text-[10px] font-bold uppercase tracking-widest">
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          <span>{featuredArticle.readTime} read</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Article Grid */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">
                    {searchQuery ? t('Search Results', 'ಹುಡುಕಾಟದ ಫಲಿತಾಂಶಗಳು') : t('Explore Articles', 'ಓದಲು ಲೇಖನಗಳು')}
                  </h3>
                  <span className="text-[10px] font-bold text-brand-pink px-2 py-0.5 bg-brand-pink/10 rounded-md">
                    {filteredArticles.length} {t('Items', 'ಭಾಗ')}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {filteredArticles.map((article, idx) => {
                    // If it's the featured one and we aren't searching/filtering, skip it here
                    if (!searchQuery && !selectedCategory && article.id === featuredArticle?.id) return null;
                    
                    return (
                      <motion.div 
                        key={article.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setSelectedArticle(article)}
                        className="bg-white rounded-[32px] p-4 shadow-sm border border-white hover:shadow-xl hover:shadow-brand-pink/5 active:scale-[0.98] transition-all cursor-pointer group"
                      >
                        <div className="aspect-square rounded-2xl overflow-hidden mb-4 relative">
                          <img 
                            src={article.imageUrl} 
                            alt={article.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 right-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md ${isBookmarked(article.id) ? 'bg-brand-pink text-white' : 'bg-black/10 text-white'}`}>
                              <Bookmark size={12} fill={isBookmarked(article.id) ? "currentColor" : "none"} />
                            </div>
                          </div>
                        </div>
                        <span className="text-[8px] font-black text-brand-pink/70 uppercase tracking-widest block mb-1">
                          {getCategoryName(article.category)}
                        </span>
                        <h5 className="font-serif text-sm text-gray-800 leading-snug mb-3 line-clamp-2">
                          {getArticleTitle(article)}
                        </h5>
                        <div className="flex items-center gap-1 text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
                          <Clock size={10} />
                          <span>{article.readTime}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {filteredArticles.length === 0 && (
                  <div className="text-center py-20">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Search size={32} className="text-gray-200" />
                    </div>
                    <h4 className="text-gray-800 font-medium mb-1">{t('No articles found', 'ಯಾವುದೇ ಲೇಖನಗಳು ಕಂಡುಬಂದಿಲ್ಲ')}</h4>
                    <p className="text-xs text-gray-400">{t('Try adjusting your search or filters', 'ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಲು ಪ್ರಯತ್ನಿಸಿ')}</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">
                  {selectedCategory 
                    ? `${t('Videos for', 'ಒಳಗೊಂಡ ವಿಡಿಯೋಗಳು')} ${getCategoryName(selectedCategory)}` 
                    : t('Recommended Videos', 'ಶಿಫಾರಸು ಮಾಡಿದ ವಿಡಿಯೋಗಳು')}
                </h3>
                {selectedCategory && (
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className="text-[9px] font-black text-brand-pink uppercase tracking-widest bg-brand-pink/10 px-3 py-1 rounded-full flex items-center gap-1"
                  >
                    <X size={10} />
                    {t('Clear Filter', 'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ')}
                  </button>
                )}
              </div>

              {isLoadingVideos ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-10 h-10 border-4 border-brand-pink/30 border-t-brand-pink rounded-full"
                  />
                  <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Loading Cinema...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {videos.map((video, idx) => (
                    <motion.div 
                      key={video.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1, type: 'spring', damping: 20 }}
                      onClick={() => setSelectedVideo(video)}
                      className="group relative bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-brand-pink/10 active:scale-[0.98] transition-all cursor-pointer border border-white"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={video.thumbnailUrl} 
                          alt={video.title} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Dramatic Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent group-hover:bg-black/40 transition-colors duration-500" />
                        
                        {/* Centered Play Button */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center text-white border border-white/30 shadow-2xl transition-transform"
                          >
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand-pink shadow-lg">
                              <Play size={24} fill="currentColor" className="ml-1" />
                            </div>
                          </motion.div>
                        </div>

                        {/* Duration Badge */}
                        <div className="absolute bottom-4 right-6 bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-3 py-1.5 rounded-full border border-white/10 tracking-widest">
                          {video.duration}
                        </div>

                        {/* Category Badge */}
                        <div className="absolute top-4 left-6 bg-brand-pink/90 backdrop-blur-md text-white text-[8px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
                          {getCategoryName(video.category)}
                        </div>
                      </div>

                      <div className="p-6 pb-8">
                        <h5 className="font-serif text-xl text-gray-800 leading-tight mb-2 group-hover:text-brand-pink transition-colors">
                          {getVideoTitle(video)}
                        </h5>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">
                          <Sparkles size={14} className="text-brand-pink/40" />
                          <span>Premium Masterclass</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {videos.length === 0 && (
                    <div className="text-center py-20">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Play size={32} className="text-gray-200" />
                      </div>
                      <h4 className="text-gray-800 font-medium mb-1">{t('No videos found', 'ಯಾವುದೇ ವಿಡಿಯೋಗಳು ಕಂಡುಬಂದಿಲ್ಲ')}</h4>
                      <p className="text-xs text-gray-400">{t('Try adjusting your search', 'ನಿಮ್ಮ ಹುಡುಕಾಟವನ್ನು ಬದಲಾಯಿಸಲು ಪ್ರಯತ್ನಿಸಿ')}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
