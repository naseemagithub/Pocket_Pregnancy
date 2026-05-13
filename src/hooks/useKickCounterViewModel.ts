import { useState, useEffect, useCallback } from 'react';

interface KickSession {
  id: string;
  count: number;
  duration: number; // seconds
  date: string;
}

export function useKickCounterViewModel() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [count, setCount] = useState(0);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [history, setHistory] = useState<KickSession[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('kick_history') || '[]');
    setHistory(saved);
  }, []);

  useEffect(() => {
    let interval: any;
    if (isSessionActive && startTime) {
      interval = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSessionActive, startTime]);

  const startSession = useCallback(() => {
    setIsSessionActive(true);
    setCount(0);
    setDuration(0);
    setStartTime(Date.now());
  }, []);

  const addKick = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  const finishSession = useCallback(() => {
    if (count > 0 && startTime) {
      const session: KickSession = {
        id: Date.now().toString(),
        count,
        duration,
        date: new Date().toISOString()
      };
      const updatedHistory = [session, ...history].slice(0, 50);
      setHistory(updatedHistory);
      localStorage.setItem('kick_history', JSON.stringify(updatedHistory));
    }
    setIsSessionActive(false);
    setCount(0);
    setDuration(0);
    setStartTime(null);
  }, [count, duration, startTime, history]);

  return {
    isSessionActive,
    count,
    duration,
    startSession,
    addKick,
    finishSession,
    stopSession: finishSession,
    sessionsResource: {
      data: history,
      status: 'SUCCESS' as 'SUCCESS' | 'LOADING' | 'ERROR',
      message: ''
    }
  };
}
