import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Sparkles, X, ChevronLeft, MessageCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface AmmyAssistantProps {
  onBack: () => void;
  messages: Message[];
  isTyping: boolean;
  suggestedReplies: string[];
  onSendMessage: (text: string) => void;
}

export const AmmyAssistant = ({ 
  onBack, 
  messages, 
  isTyping, 
  suggestedReplies, 
  onSendMessage 
}: AmmyAssistantProps) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Focus input on mount (e.g. when bottom sheet opens)
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 400); // Wait for animation to finish
    return () => clearTimeout(timer);
  }, []);

  const handleSend = (textOverride?: string) => {
    const text = textOverride || input;
    if (!text.trim()) return;
    onSendMessage(text);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-brand-bg relative overflow-hidden">
      {/* Header / Handle */}
      <div className="pt-2 pb-4 px-6 flex flex-col items-center bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mb-6 mt-1" />
        <div className="w-full flex items-center justify-between">
          <button 
            onClick={onBack}
            className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20" />
              </div>
              <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Ammy Assistant</h2>
            </div>
          </div>
          <button 
            onClick={onBack}
            className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-white shadow-sm ${
                  msg.sender === 'user' ? 'bg-green-500 text-white' : 'bg-gray-700 text-white'
                }`}>
                  {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`p-4 rounded-3xl shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-green-600 text-white rounded-br-none' 
                    : 'bg-white text-gray-700 rounded-bl-none border border-gray-100'
                }`}>
                  <div className="text-[13px] leading-relaxed prose prose-sm max-w-none">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                  <span className={`text-[10px] mt-2 block opacity-40 font-bold tracking-widest uppercase ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start px-10"
            >
              <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none flex gap-1.5 items-center shadow-sm">
                <div className="w-1.5 h-1.5 bg-green-500/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-green-500/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-green-500/40 rounded-full animate-bounce" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Area */}
      <div className="p-4 bg-white border-t border-gray-50 pb-8">
        {/* Suggested Replies */}
        {suggestedReplies.length > 0 && !isTyping && (
          <div className="flex flex-wrap gap-2 mb-4">
            {suggestedReplies.map((reply, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend(reply)}
                className="px-4 py-2 bg-green-50 border border-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm"
              >
                {reply}
              </motion.button>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about symptoms, food safety..."
            className="w-full bg-gray-100 border-none rounded-3xl py-4 pl-6 pr-14 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all placeholder:text-gray-400"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className={`absolute right-2 top-2 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              input.trim() && !isTyping ? 'bg-green-600 text-white shadow-lg' : 'bg-transparent text-gray-300'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
