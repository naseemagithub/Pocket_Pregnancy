import { useState, useCallback, useEffect } from 'react';
import { PregnancyInfo } from '../types';

export function useAiChatViewModel(pregnancyInfo: PregnancyInfo | null) {
  const [messages, setMessages] = useState<{ id: string, text: string, sender: 'user' | 'bot', timestamp: Date }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>([]);

  // Initialize with greeting if empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { id: '1', text: "Hello! I'm Ammy, your AI pregnancy assistant. How are you feeling today?", sender: 'bot', timestamp: new Date() }
      ]);
      setSuggestedReplies(["I'm feeling great", "I have some back pain", "Is papaya safe?", "When is my next scan?"]);
    }
  }, [messages.length]);

  const sendMessage = useCallback(async (text: string) => {
    const userMsg = { id: Date.now().toString(), text, sender: 'user' as const, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setSuggestedReplies([]);

    try {
      const { AmmyAI } = await import('../services/geminiService');
      const history = messages.map(m => ({
        role: m.sender === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: m.text }]
      }));
      
      const response = await AmmyAI.chat(text, pregnancyInfo?.weeks || 0, history);
      
      const botMsg = { id: (Date.now() + 1).toString(), text: response, sender: 'bot' as const, timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
      setSuggestedReplies(["Tell me more", "I see", "Thanks!"]);
    } catch (err) {
      console.error(err);
      setIsTyping(false);
    }
  }, [messages, pregnancyInfo?.weeks]);

  return {
    messages,
    isTyping,
    suggestedReplies,
    sendMessage
  };
}
