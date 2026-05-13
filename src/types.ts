/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { addDays, differenceInWeeks, format, parseISO } from 'date-fns';

export interface User {
  id: string;
  name: string;
  babyName?: string;
  emergencyPhone?: string;
  lmpDate: string; // ISO format
  avatarUrl?: string;
  startWeight?: number;
  bookmarkedArticles: string[];
  settings: {
    pushNotifications: boolean;
    notificationSound: 'default' | 'gentle' | 'chime' | 'pulse';
    units: 'metric' | 'imperial';
    theme: 'light' | 'dark';
    language: 'en' | 'kn';
  };
}

export interface PregnancyInfo {
  weeks: number;
  days: number;
  totalDays: number;
  dueDate: Date;
  trimester: 1 | 2 | 3;
  percentage: number;
}

export interface DailyLog {
  id: string;
  date: string; // ISO format
  mood?: string;
  weight?: number;
  symptoms: string[];
  notes?: string;
}

export interface Article {
  id: string;
  title: string;
  title_kn?: string;
  category: string;
  content: string;
  content_kn?: string;
  imageUrl: string;
  readTime: string;
}

export interface ArticleCategory {
  id: string;
  name: string;
  name_kn?: string;
  icon: string;
}

export interface Video {
  id: string;
  title: string;
  title_kn?: string;
  thumbnailUrl: string;
  youtubeId: string;
  duration: string;
  category: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number;
}

export interface KickSession {
  id: string;
  date: string;
  duration: number; // seconds
  count: number;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: Comment[];
  clubId: string; // e.g. "August 2025"
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
}

export interface Contraction {
  id: string;
  startTime: string;
  endTime?: string;
  duration: number; // seconds
  frequency?: number; // seconds (time since last contraction start)
}

export interface Appointment {
  id: string;
  title: string;
  date: string; // ISO format
  type: 'scan' | 'vaccination' | 'checkup';
  notes?: string;
  remindAt?: string; // ISO time
  repeat: 'none' | 'daily' | 'weekly';
}

export interface NutritionLog {
  id: string;
  date: string; // ISO format (day only)
  eatenItems: string[]; // IDs of items from a predefined list
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  nutrients: string;
}

export interface BabyStats {
  week: number;
  sizeComparison: string; // e.g. "Size of a Mango"
  length: string; // e.g. "28 cm"
  weight: string; // e.g. "500 g"
  description: string;
  image?: string;
  tip?: string;
  milestone?: string;
  description_kn?: string;
  tip_kn?: string;
}
