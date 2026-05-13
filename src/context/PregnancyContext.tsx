/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, DailyLog, PregnancyInfo, WeightEntry, KickSession, Post, Comment, Contraction, Appointment, NutritionLog } from '../types';
import { PregnancyCalculator } from '../utils/PregnancyCalculator';
import { StorageService } from '../services/StorageService';
import { format, isSameDay, parseISO } from 'date-fns';

interface PregnancyContextType {
  user: User | null;
  logs: DailyLog[];
  weightEntries: WeightEntry[];
  kickSessions: KickSession[];
  contractions: Contraction[];
  appointments: Appointment[];
  nutritionLogs: NutritionLog[];
  posts: Post[];
  pregnancyInfo: PregnancyInfo | null;
  syncStatus: 'synced' | 'pending' | 'offline';
  syncData: () => Promise<void>;
  updateLMP: (date: string) => void;
  updateUser: (data: Partial<User>) => void;
  toggleBookmark: (articleId: string) => void;
  addLog: (log: Omit<DailyLog, 'id'>) => void;
  addWeight: (weight: number) => void;
  addKickSession: (session: Omit<KickSession, 'id'>) => void;
  addPost: (content: string) => void;
  likePost: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  addContraction: (contraction: Contraction) => void;
  clearContractions: () => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  deleteAppointment: (id: string) => void;
  updateNutrition: (day: string, foodId: string, value: boolean) => void;
}

const PregnancyContext = createContext<PregnancyContextType | undefined>(undefined);

export const PregnancyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => StorageService.get<User>('user'));
  const [logs, setLogs] = useState<DailyLog[]>(() => StorageService.get<DailyLog[]>('logs') || []);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>(() => StorageService.get<WeightEntry[]>('weights') || []);
  const [kickSessions, setKickSessions] = useState<KickSession[]>(() => StorageService.get<KickSession[]>('kicks') || []);
  const [contractions, setContractions] = useState<Contraction[]>(() => StorageService.get<Contraction[]>('contractions') || []);
  const [appointments, setAppointments] = useState<Appointment[]>(() => StorageService.get<Appointment[]>('appointments') || []);
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLog[]>(() => StorageService.get<NutritionLog[]>('nutrition') || []);
  const [posts, setPosts] = useState<Post[]>(() => StorageService.get<Post[]>('posts') || []);
  const [pregnancyInfo, setPregnancyInfo] = useState<PregnancyInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'pending' | 'offline'>('synced');

  // Migration from v1 to v2 logic
  useEffect(() => {
    const version = StorageService.get<number>('db_version') || 1;
    if (version < 2) {
      console.log('Migrating database from v1 to v2...');
      // In v2 we ensure every record has a userId (simplified for demo)
      const currentUserId = user?.id || 'anonymous';
      StorageService.save('db_version', 2);
    }
  }, [user]);

  const syncData = async () => {
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('pending');
    
    // Simulation of Firebase Conflict Resolution
    // Strategy: merge local changes with cloud, newer timestamp wins
    console.log('Syncing data with Firebase...');
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network latency
    
    setSyncStatus('synced');
  };

  useEffect(() => {
    window.addEventListener('online', syncData);
    window.addEventListener('offline', () => setSyncStatus('offline'));
    return () => {
      window.removeEventListener('online', syncData);
      window.removeEventListener('offline', () => setSyncStatus('offline'));
    };
  }, []);

  useEffect(() => {
    if (user?.lmpDate) {
      setPregnancyInfo(PregnancyCalculator.calculate(user.lmpDate));
    }
  }, [user?.lmpDate]);

  const updateLMP = (date: string) => {
    const newUser = { ...user, id: user?.id || '1', name: user?.name || 'Mama', lmpDate: date };
    setUser(newUser as User);
    StorageService.save('user', newUser);
  };

  const updateUser = (data: Partial<User>) => {
    //@ts-ignore
    const newUser = { 
      ...user, 
      id: user?.id || '1', 
      name: user?.name || 'Mama', 
      lmpDate: user?.lmpDate || new Date().toISOString(), 
      bookmarkedArticles: user?.bookmarkedArticles || [],
      settings: user?.settings || {
        pushNotifications: true,
        notificationSound: 'default',
        units: 'metric',
        theme: 'light',
        language: 'en'
      },
      ...data 
    };
    setUser(newUser as User);
    StorageService.save('user', newUser);
  };

  const toggleBookmark = (articleId: string) => {
    const currentBookmarks = user?.bookmarkedArticles || [];
    const newBookmarks = currentBookmarks.includes(articleId)
      ? currentBookmarks.filter(id => id !== articleId)
      : [...currentBookmarks, articleId];
    updateUser({ bookmarkedArticles: newBookmarks });
  };

  const addLog = (logData: Omit<DailyLog, 'id'>) => {
    const existingIndex = logs.findIndex(l => isSameDay(parseISO(l.date), parseISO(logData.date)));
    let newLogs: DailyLog[];
    
    if (existingIndex >= 0) {
      const updatedLog = { ...logs[existingIndex], ...logData, id: logs[existingIndex].id };
      newLogs = [...logs];
      newLogs[existingIndex] = updatedLog;
    } else {
      const newLog: DailyLog = { ...logData, id: Date.now().toString() };
      newLogs = [newLog, ...logs];
    }
    
    setLogs(newLogs);
    StorageService.save('logs', newLogs);
  };

  const addWeight = (weight: number) => {
    const newEntry: WeightEntry = { id: Date.now().toString(), date: new Date().toISOString(), weight };
    const newEntries = [newEntry, ...weightEntries].sort((a, b) => b.date.localeCompare(a.date));
    setWeightEntries(newEntries);
    StorageService.save('weights', newEntries);
  };

  const addKickSession = (sessionData: Omit<KickSession, 'id'>) => {
    const newSession: KickSession = { ...sessionData, id: Date.now().toString() };
    const newSessions = [newSession, ...kickSessions].sort((a, b) => b.date.localeCompare(a.date));
    setKickSessions(newSessions);
    StorageService.save('kicks', newSessions);
  };

  const addPost = (content: string) => {
    if (!user || !pregnancyInfo) return;
    const clubId = format(pregnancyInfo.dueDate, 'MMMM yyyy');
    const newPost: Post = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      content,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: [],
      clubId
    };
    const newPosts = [newPost, ...posts];
    setPosts(newPosts);
    StorageService.save('posts', newPosts);
  };

  const likePost = (postId: string) => {
    const newPosts = posts.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p);
    setPosts(newPosts);
    StorageService.save('posts', newPosts);
  };

  const addComment = (postId: string, content: string) => {
    if (!user) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      content,
      timestamp: new Date().toISOString()
    };
    const newPosts = posts.map(p => 
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    );
    setPosts(newPosts);
    StorageService.save('posts', newPosts);
  };

  const addContraction = (contraction: Contraction) => {
    const newContractions = [contraction, ...contractions];
    setContractions(newContractions);
    StorageService.save('contractions', newContractions);
  };

  const clearContractions = () => {
    setContractions([]);
    StorageService.save('contractions', []);
  };

  const addAppointment = (data: Omit<Appointment, 'id'>) => {
    const newAppt: Appointment = { ...data, id: Date.now().toString() };
    const newList = [...appointments, newAppt].sort((a, b) => a.date.localeCompare(b.date));
    setAppointments(newList);
    StorageService.save('appointments', newList);
    
    // In a final implementation, we would call ReminderService.schedule(newAppt) here
  };

  const deleteAppointment = (id: string) => {
    const newList = appointments.filter(a => a.id !== id);
    setAppointments(newList);
    StorageService.save('appointments', newList);
  };

  const updateNutrition = (day: string, foodId: string, value: boolean) => {
    const existingLog = nutritionLogs.find(l => l.date === day);
    let newLogs: NutritionLog[];
    
    if (existingLog) {
      const newItems = value 
        ? [...existingLog.eatenItems, foodId]
        : existingLog.eatenItems.filter(id => id !== foodId);
      
      newLogs = nutritionLogs.map(l => l.date === day ? { ...l, eatenItems: Array.from(new Set(newItems)) } : l);
    } else {
      newLogs = [...nutritionLogs, { id: Date.now().toString(), date: day, eatenItems: value ? [foodId] : [] }];
    }
    
    setNutritionLogs(newLogs);
    StorageService.save('nutrition', newLogs);
  };

  return (
    <PregnancyContext.Provider value={{ 
      user, logs, weightEntries, kickSessions, contractions, appointments, nutritionLogs, posts, pregnancyInfo, 
      syncStatus, syncData,
      updateLMP, updateUser, toggleBookmark, addLog, addWeight, addKickSession, addPost, likePost, addComment, 
      addContraction, clearContractions, addAppointment, deleteAppointment, updateNutrition 
    }}>
      {children}
    </PregnancyContext.Provider>
  );
};

export const usePregnancy = () => {
  const context = useContext(PregnancyContext);
  if (context === undefined) {
    throw new Error('usePregnancy must be used within a PregnancyProvider');
  }
  return context;
};
