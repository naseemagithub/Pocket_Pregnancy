/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HealthAlerts } from './components/HealthAlerts';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Home, Calendar, Users, User as UserIcon, Heart, ChevronRight, Plus, Droplets, Weight, Smile, Activity, MessageSquare, MessageCircle, Monitor as ActivityIcon, Book, Timer, Bell, Globe, Moon, Download, Scale, Settings, Volume2, Music, Play, Sparkles, AlertTriangle, Repeat, ShieldAlert, Utensils, Footprints, Square, Stethoscope } from 'lucide-react';
import { PregnancyProvider, usePregnancy } from './context/PregnancyContext';
import { WeeklyContentService } from './services/WeeklyContentService';
import { CircularProgress } from './components/CircularProgress';
import { KickCounter } from './components/KickCounter';
import { WeightTracker } from './components/WeightTracker';
import { ArticleLibrary } from './components/ArticleLibrary';
import { SymptomLogger } from './components/SymptomLogger';
import { HistoryCalendar } from './components/HistoryCalendar';
import { CommunityForum } from './components/CommunityForum';
import { ContractionTimer } from './components/ContractionTimer';
import { NutritionPlate } from './components/NutritionPlate';
import { AppointmentTracker } from './components/AppointmentTracker';
import { format, parseISO, differenceInDays } from 'date-fns';
import { User } from './types';
import { ReportService } from './services/ReportService';
import { NotificationService } from './services/NotificationService';

import { Video } from './types';
import { VideoService } from './services/VideoService';
import { AmmyAssistant } from './components/AmmyAssistant';
import { FoodSafetyGuide } from './components/FoodSafetyGuide';
import { HealthTracker } from './components/HealthTracker';
import { SafetyScreen } from './components/SafetyScreen';
import { HealthDashboardScreen } from './components/HealthDashboardScreen';
import { useAiChatViewModel } from './hooks/useAiChatViewModel';
import { useKickCounterViewModel } from './hooks/useKickCounterViewModel';

// --- Components ---

const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const { user } = usePregnancy();
  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const tabs = [
    { id: 'home', icon: Home, label: t('Home', 'ಮನೆ') },
    { id: 'calendar', icon: Calendar, label: t('Journal', 'ಡೈರಿ') },
    { id: 'community', icon: Users, label: t('Forum', 'ಚರ್ಚೆ') },
    { id: 'library', icon: Book, label: t('Explore', 'ಓದಿ') },
    { id: 'profile', icon: UserIcon, label: t('Me', 'ನಾನು') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bottom-nav-blur h-20 px-6 flex items-center justify-between z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          id={`nav-${tab.id}`}
          onClick={() => setActiveTab(tab.id)}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === tab.id ? 'text-brand-pink scale-110' : 'text-gray-400'
          }`}
        >
          <tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
          <span className="text-[10px] font-medium tracking-wide uppercase">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};

const TopHeader = ({ onOpenAmmy, onOpenHealth }: { onOpenAmmy?: () => void, onOpenHealth?: () => void }) => {
  const { user, pregnancyInfo } = usePregnancy();
  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  return (
    <div className="pt-8 pb-4 px-0 flex justify-between items-center bg-brand-bg">
      <div>
        <h2 className="font-serif text-2xl text-gray-700">{t('Hello', 'ನಮಸ್ಕಾರ')}, {user?.name || t('Mama', 'ಅಮ್ಮ')}</h2>
        <p className="text-sm text-brand-blue-dark/70 font-medium">
          {pregnancyInfo 
            ? t(`Week ${pregnancyInfo.weeks}, Day ${pregnancyInfo.days}`, `ವಾರ ${pregnancyInfo.weeks}, ದಿನ ${pregnancyInfo.days}`) 
            : t('Set your LMP to begin', 'ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ LMP ದಿನಾಂಕವನ್ನು ಸೆಟ್ ಮಾಡಿ')}
        </p>
      </div>
      <div className="flex gap-2">
        <button 
          onClick={onOpenAmmy}
          className="w-12 h-12 rounded-2xl bg-brand-pink-dark text-white flex items-center justify-center shadow-lg shadow-brand-pink/20 active:scale-90 transition-transform"
        >
          <Sparkles size={24} />
        </button>
        <button 
          onClick={onOpenHealth}
          className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center border border-brand-pink/20 active:scale-90 transition-transform"
        >
          <Heart className="text-brand-pink" size={24} fill="currentColor" />
        </button>
      </div>
    </div>
  );
};

// --- Pages ---

const DashboardView = ({ 
  onOpenKicks, onOpenWeight, onOpenLogger, onOpenTimer, onOpenNutrition, onOpenAppointments, onOpenLibraryWithVideo,
  onOpenAmmy, onOpenFoodSafety, onOpenHealth, onOpenAlerts
}: { 
  onOpenKicks: () => void, 
  onOpenWeight: () => void, 
  onOpenLogger: () => void, 
  onOpenTimer: () => void,
  onOpenNutrition: () => void,
  onOpenAppointments: () => void,
  onOpenLibraryWithVideo: (v: Video) => void,
  onOpenAmmy: () => void,
  onOpenFoodSafety: () => void,
  onOpenHealth: () => void,
  onOpenAlerts: () => void
}) => {
  const { user, pregnancyInfo } = usePregnancy();
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);
  
  useEffect(() => {
    if (!pregnancyInfo) return;
    const loadFeatured = async () => {
      const videos = await VideoService.searchVideos(`pregnancy week ${pregnancyInfo.weeks} tips`);
      if (videos.length > 0) {
        setFeaturedVideo(videos[0]);
      }
    };
    loadFeatured();
  }, [pregnancyInfo?.weeks]);

  if (!pregnancyInfo) return null;

  const babyStats = WeeklyContentService.getStats(pregnancyInfo.weeks, user?.settings?.language || 'en');
  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-6 pb-32"
    >
      {/* Hero Info - Week count focus */}
      <div className="pt-4 pb-6 px-0 transition-all bg-brand-bg">
        <h1 className="font-serif text-3xl text-gray-800 mb-1">{t('Mantra of Motherhood', 'ತಾಯ್ತನದ ಮಂತ್ರ')}</h1>
        <p className="text-[10px] font-bold text-brand-pink uppercase tracking-widest">{t('Week', 'ವಾರ')} {pregnancyInfo.weeks} • {t('Third Trimester', 'ಮೂರನೇ ತ್ರೈಮಾಸಿಕ')}</p>
      </div>

      {/* Circular Progress Section */}
      <div className="flex justify-center py-10">
        <CircularProgress 
          percentage={pregnancyInfo.percentage} 
          week={pregnancyInfo.weeks} 
          daysRemaining={Math.max(0, 280 - pregnancyInfo.totalDays)} 
        />
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-4 gap-2 mb-8 px-1">
        {[
          { icon: Weight, label: t('Weight', 'ತೂಕ'), color: 'bg-brand-peach/10 text-brand-peach-dark', action: onOpenWeight },
          { icon: Activity, label: t('Kicks', 'ಕಿಕ್'), color: 'bg-brand-green/10 text-brand-green-dark', action: onOpenKicks },
          { icon: ShieldAlert, label: t('Safety', 'ಸುರಕ್ಷತೆ'), color: 'bg-red-50 text-red-600', action: onOpenAlerts },
          { icon: Heart, label: t('Health', 'ಆರೋಗ್ಯ'), color: 'bg-emerald-50 text-emerald-600', action: onOpenHealth },
        ].map((item) => (
          <button 
            key={item.label} 
            onClick={item.action}
            className="flex flex-col items-center group cursor-pointer focus:outline-none"
          >
            <div className={`w-10 h-10 rounded-2xl ${item.color} flex items-center justify-center mb-2 shadow-sm group-active:scale-90 transition-transform border border-current opacity-80 group-hover:opacity-100`}>
              <item.icon size={18} />
            </div>
            <span className="text-[8px] uppercase font-bold tracking-widest text-gray-400 font-black">{item.label}</span>
          </button>
        ))}
      </div>

      <main className="space-y-8">
        {/* Quick Insights */}
        <div className="grid grid-cols-2 gap-4">
          <div className="soft-card bg-blue-50/50 border-blue-100 cursor-pointer" onClick={onOpenNutrition}>
            <Droplets size={20} className="text-blue-500 mb-2" />
            <h4 className="text-[10px] font-black text-blue-800 uppercase tracking-widest">{t('Water Goal', 'ನೀರಿನ ಗುರಿ')}</h4>
            <p className="text-xl font-black text-blue-900">1.8 <span className="text-[10px]">Litres</span></p>
          </div>
          <div className="soft-card bg-amber-50/50 border-amber-100 cursor-pointer" onClick={onOpenWeight}>
            <Scale size={20} className="text-amber-500 mb-2" />
            <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest">{t('Weight Gain', 'ತೂಕ ಹೆಚ್ಚಳ')}</h4>
            <p className="text-xl font-black text-amber-900">+8.2 <span className="text-[10px]">kg</span></p>
          </div>
        </div>

        {/* My Care Section - Adding missing links here */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">{t('My Care Tools', 'ನನ್ನ ಆರೋಗ್ಯ ಸಾಧನಗಳು')}</h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Utensils, label: t('Nutrition', 'ಪೌಷ್ಟಿಕಾಂಶ'), color: 'bg-orange-50 text-orange-600', action: onOpenNutrition },
              { icon: Calendar, label: t('Visits', 'ಭೇಟಿಗಳು'), color: 'bg-indigo-50 text-indigo-600', action: onOpenAppointments },
              { icon: Smile, label: t('Symptoms', 'ಲಕ್ಷಣಗಳು'), color: 'bg-purple-50 text-purple-600', action: onOpenLogger },
              { icon: Timer, label: t('Timer', 'ಟೈಮರ್'), color: 'bg-rose-50 text-rose-600', action: onOpenTimer },
              { icon: ShieldAlert, label: t('Food Safety', 'ಆಹಾರ ಸುರಕ್ಷತೆ'), color: 'bg-teal-50 text-teal-600', action: onOpenFoodSafety },
              { icon: ActivityIcon, label: t('Tracker', 'ಟ್ರ್ಯಾಕರ್'), color: 'bg-blue-50 text-blue-600', action: () => onOpenHealth() },
            ].map((item) => (
              <button 
                key={item.label}
                onClick={item.action}
                className="soft-card !p-4 flex flex-col items-center text-center gap-2 border-none bg-white hover:shadow-md transition-shadow active:scale-95"
              >
                <div className={`w-8 h-8 rounded-xl ${item.color} flex items-center justify-center`}>
                  <item.icon size={16} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-wider text-gray-500">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Weekly Progress Bar */}
        <div className="soft-card group hover:border-brand-pink/20 transition-all cursor-pointer" onClick={() => onOpenLibraryWithVideo(featuredVideo || {} as Video)}>
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-brand-pink" />
              <span className="text-[10px] font-bold text-brand-pink uppercase tracking-widest">{t('Tip of the Week', 'ವಾರದ ಸಲಹೆ')}</span>
            </div>
            <span className="text-[10px] font-bold text-gray-400">Week {pregnancyInfo.weeks}</span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed font-serif italic mb-4">
            "{babyStats.tip || "Eat well, rest often, and enjoy this journey!"}"
          </p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden relative shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (pregnancyInfo.weeks / 40) * 100)}%` }}
              className="h-full bg-gradient-to-r from-brand-pink to-brand-peach relative z-10"
            />
          </div>
        </div>
      </main>
    </motion.div>
  );
};

const ProfilePage = () => {
  const { user, pregnancyInfo, updateUser, updateLMP, logs, weightEntries, kickSessions, appointments, syncStatus, syncData } = usePregnancy();
  const [name, setName] = useState(user?.name || '');
  const [babyName, setBabyName] = useState(user?.babyName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.emergencyPhone || '');
  const [startWeight, setStartWeight] = useState(user?.startWeight?.toString() || '');
  const [date, setDate] = useState(user?.lmpDate ? user.lmpDate.split('T')[0] : '');
  const [isExporting, setIsExporting] = useState(false);

  const handleSaveProfile = () => {
    updateUser({ 
      name, 
      babyName, 
      emergencyPhone,
      startWeight: startWeight ? parseFloat(startWeight) : undefined 
    });
    if (date) {
      updateLMP(new Date(date).toISOString());
    }
    alert('Profile updated successfully!');
  };

  const handleToggleSetting = (key: keyof NonNullable<User['settings']>) => {
    if (!user || !user.settings) return;
    updateUser({
      settings: {
        ...user.settings,
        [key]: !user.settings[key as 'pushNotifications']
      }
    });
  };

  const handleUnitToggle = () => {
    if (!user) return;
    updateUser({
      settings: {
        ...user.settings,
        units: user.settings.units === 'metric' ? 'imperial' : 'metric'
      }
    });
  };

  const handleExportData = () => {
    if (!user || !pregnancyInfo) return;
    setIsExporting(true);
    
    // Use a small timeout to let the UI update (showing the spinner)
    setTimeout(() => {
      try {
        ReportService.generateReport(
          user,
          pregnancyInfo,
          logs,
          weightEntries,
          kickSessions,
          appointments
        );
        if (user.settings.notificationSound) {
          NotificationService.playSound(user.settings.notificationSound);
        }
      } catch (error) {
        console.error('Report generation failed:', error);
        alert('Failed to generate report. Please try again.');
      } finally {
        setIsExporting(false);
      }
    }, 500);
  };

  const babyDisplayName = user?.babyName ? `Baby ${user.babyName}` : `Baby ${user?.name ? user.name.split(' ')[0] : 'Mama'}'s`;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="px-6 pb-32 space-y-8"
    >
      {/* Header Profile Section */}
      <div className="pt-8 flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-[32px] bg-brand-pink/10 flex items-center justify-center text-brand-pink mb-4 shadow-inner">
          <UserIcon size={48} />
        </div>
        <h2 className="font-serif text-3xl text-gray-800">{user?.name}</h2>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-brand-pink font-bold text-sm bg-brand-pink/10 px-4 py-1.5 rounded-full uppercase tracking-wider">
            {babyDisplayName}
          </span>
          <span className="text-brand-blue font-bold text-sm bg-brand-blue/10 px-4 py-1.5 rounded-full uppercase tracking-wider">
            Week {pregnancyInfo?.weeks}
          </span>
        </div>
        
        <button 
          onClick={syncData}
          className="mt-6 flex items-center gap-2 bg-white/50 border border-gray-100 px-4 py-2 rounded-full shadow-sm hover:shadow-md transition-all group"
        >
          <div className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-green-500' : syncStatus === 'offline' ? 'bg-gray-400' : 'bg-brand-pink animate-pulse'}`} />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
            {syncStatus === 'synced' ? 'Cloud Synced' : syncStatus === 'offline' ? 'Offline Mode' : 'Syncing...'}
          </span>
          <Repeat size={12} className={`text-gray-400 group-hover:rotate-180 transition-transform duration-500 ${syncStatus === 'pending' ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Edit Profile Form */}
      <div className="soft-card">
        <div className="flex items-center gap-2 mb-6">
          <Settings size={20} className="text-brand-pink" />
          <h3 className="font-serif text-xl">Edit Profile</h3>
        </div>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-pink/20"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Baby Name</label>
              <input 
                type="text" 
                value={babyName} 
                onChange={(e) => setBabyName(e.target.value)}
                placeholder="Unknown"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-pink/20"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Language</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => updateUser({ settings: { ...user?.settings, language: 'en' } })}
                className={`py-3 rounded-2xl border font-bold text-xs transition-all ${user?.settings?.language === 'en' ? 'bg-brand-pink text-white border-brand-pink shadow-md' : 'bg-white text-gray-500 border-gray-100'}`}
              >
                English
              </button>
              <button 
                onClick={() => updateUser({ settings: { ...user?.settings, language: 'kn' } })}
                className={`py-3 rounded-2xl border font-bold text-xs transition-all ${user?.settings?.language === 'kn' ? 'bg-brand-pink text-white border-brand-pink shadow-md' : 'bg-white text-gray-500 border-gray-100'}`}
              >
                ಕನ್ನಡ (Kannada)
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Emergency Contact (Doctor/Family)</label>
            <input 
              type="tel" 
              value={emergencyPhone} 
              onChange={(e) => setEmergencyPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">LMP Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-pink/20"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Start Weight</label>
              <input 
                type="number" 
                value={startWeight} 
                onChange={(e) => setStartWeight(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-pink/20"
              />
            </div>
          </div>

          <button 
            onClick={handleSaveProfile}
            className="w-full bg-brand-pink text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-pink/20 active:scale-95 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Settings List */}
      <div className="soft-card">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-6">Preferences</h3>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                <Bell size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700">Push Notifications</p>
                <p className="text-[10px] text-gray-400">Daily tips & reminders</p>
              </div>
            </div>
            <button 
              onClick={() => handleToggleSetting('pushNotifications')}
              className={`w-12 h-6 rounded-full transition-all flex items-center p-1 ${user?.settings?.pushNotifications ? 'bg-brand-pink' : 'bg-gray-200'}`}
            >
              <motion.div 
                animate={{ x: user?.settings?.pushNotifications ? 24 : 0 }}
                className="w-4 h-4 bg-white rounded-full shadow-sm" 
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand-green/10 flex items-center justify-center text-brand-green">
                <Scale size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700">Unit System</p>
                <p className="text-[10px] text-gray-400">Current: {user?.settings?.units}</p>
              </div>
            </div>
            <button 
              onClick={handleUnitToggle}
              className="px-4 py-2 rounded-xl bg-gray-50 text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              {user?.settings?.units === 'metric' ? 'Switch to Imperial' : 'Switch to Metric'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
                <Music size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700">Alert Sound</p>
                <div className="flex gap-2 mt-1">
                  {(['default', 'gentle', 'chime', 'pulse'] as const).map((sound) => (
                    <button 
                      key={sound}
                      onClick={() => {
                        if (user) {
                          updateUser({ settings: { ...user.settings, notificationSound: sound } });
                          NotificationService.playSound(sound);
                        }
                      }}
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md transition-all ${user?.settings?.notificationSound === sound ? 'bg-brand-pink text-white shadow-sm' : 'bg-gray-100 text-gray-400'}`}
                    >
                      {sound}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
                <Globe size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700">App Language (ಭಾಷೆ)</p>
                <div className="flex gap-2 mt-1">
                  <button 
                    onClick={() => user && updateUser({ settings: { ...user.settings, language: 'en' } })}
                    className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md transition-all ${user?.settings?.language !== 'kn' ? 'bg-brand-pink text-white shadow-sm' : 'bg-gray-100 text-gray-400'}`}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => user && updateUser({ settings: { ...user.settings, language: 'kn' } })}
                    className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md transition-all ${user?.settings?.language === 'kn' ? 'bg-brand-pink text-white shadow-sm' : 'bg-gray-100 text-gray-400'}`}
                  >
                    ಕನ್ನಡ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="soft-card bg-brand-blue/30 border-none !p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
          <Globe size={120} />
        </div>
        <h3 className="text-brand-blue-dark font-serif text-2xl mb-2 relative z-10">Export Summary</h3>
        <p className="text-brand-blue-dark/80 text-sm mb-6 max-w-[200px] leading-relaxed relative z-10 transition-all font-medium">
          Generate a detailed pregnancy progress report to share with your healthcare provider.
        </p>
        <button 
          onClick={handleExportData}
          disabled={isExporting}
          className="w-full bg-white text-brand-blue-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-brand-blue-dark/10 relative z-10 disabled:opacity-50"
        >
          {isExporting ? (
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <Download size={20} />
            </motion.div>
          ) : (
            <>
              <Download size={20} />
              <span>Generate PDF Report</span>
            </>
          )}
        </button>
      </div>

      <div className="text-center pb-10">
        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-[0.3em]">Pregnancy Journey App v1.2</p>
      </div>
    </motion.div>
  );
};

const CalendarPage = () => {
  return null;
};

const Onboarding = () => {
  const { updateUser, updateLMP } = usePregnancy();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');

  const handleStart = () => {
    if (!name || !date) {
      alert('Please provide your name and LMP date to continue.');
      return;
    }
    updateUser({ 
      name, 
      bookmarkedArticles: [], 
      settings: { 
        pushNotifications: true, 
        notificationSound: 'default',
        units: 'metric', 
        theme: 'light',
        language: 'en'
      } 
    });
    updateLMP(new Date(date).toISOString());
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] bg-brand-bg flex flex-col p-10 pt-24 overflow-y-auto"
    >
      <div className="flex-1 max-w-sm mx-auto w-full">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-24 h-24 bg-brand-pink/15 rounded-[36px] flex items-center justify-center mb-10 mx-auto"
        >
          <Heart className="text-brand-pink" size={44} fill="currentColor" />
        </motion.div>
        
        <h2 className="font-serif text-4xl text-center mb-3 text-gray-800">Welcome, Mama</h2>
        <p className="text-center text-gray-500 mb-14 font-medium leading-relaxed">
          Embark on your beautiful 40-week journey with us. Every day is a gift.
        </p>
        
        <div className="space-y-10">
          <div className="relative">
            <label className="text-[10px] font-bold text-brand-pink uppercase mb-3 tracking-[0.2em] block">Your Name</label>
            <input 
              id="onboarding-name"
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white rounded-3xl px-8 py-5 shadow-sm border border-brand-pink/5 focus:outline-none focus:ring-4 focus:ring-brand-pink/10 transition-all font-medium text-lg placeholder:text-gray-300"
              placeholder="e.g. Sarah"
            />
          </div>
          
          <div className="relative">
            <label className="text-[10px] font-bold text-brand-pink uppercase mb-3 tracking-[0.2em] block">Last Menstrual Period (LMP)</label>
            <input 
              id="onboarding-lmp"
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white rounded-3xl px-8 py-5 shadow-sm border border-brand-pink/5 focus:outline-none focus:ring-4 focus:ring-brand-pink/10 transition-all font-medium text-lg text-gray-700"
            />
            <p className="text-[11px] text-gray-400 mt-4 leading-relaxed italic px-2">
              We'll use this to calculate your milestones and prepare your personalized timeline.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 max-w-sm mx-auto w-full pb-10">
        <button 
          id="btn-start-journey"
          onClick={handleStart}
          className="w-full bg-brand-pink text-white font-bold py-6 rounded-[28px] text-xl shadow-2xl shadow-brand-pink/40 active:scale-[0.98] transition-all hover:bg-brand-pink/90"
        >
          Start Journey
        </button>
      </div>
    </motion.div>
  );
};

// --- Main App ---

function AppContent() {
  const { user, pregnancyInfo } = usePregnancy();
  const [activeTab, setActiveTab] = useState('home');
  const [activeView, setActiveView] = useState<'main' | 'kick_counter' | 'weight_tracker' | 'symptom_logger' | 'article_library' | 'contraction_timer' | 'nutrition_plate' | 'appointment_tracker' | 'ammy_ai' | 'food_safety' | 'health_tracker' | 'health_alerts' | 'safety_screen' | 'health_dashboard'>('main');
  
  // Persistent AI Chat State via ViewModel
  const { messages, isTyping, suggestedReplies, sendMessage } = useAiChatViewModel(pregnancyInfo);
  
  // Persistent Kick Counter via ViewModel for the Hub widget
  const kickCounter = useKickCounterViewModel();

  const handleOpenAmmy = (contextualQuery?: string) => {
    setActiveView('ammy_ai');
    if (contextualQuery) {
      // Small delay to allow the Ammy view to mount and animation to start
      setTimeout(() => sendMessage(contextualQuery), 600);
    }
  };

  const [loggerDate, setLoggerDate] = useState<string | undefined>(undefined);
  const [selectedVideoAtStart, setSelectedVideoAtStart] = useState<Video | null>(null);
  const [showMilestone, setShowMilestone] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Splash screen timer
    const timer = setTimeout(() => setInitialLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 4000);
  };

  useEffect(() => {
    if (pregnancyInfo?.weeks) {
      const stats = WeeklyContentService.getStats(pregnancyInfo.weeks, user?.settings?.language || 'en');
      if (stats.milestone) {
        setShowMilestone(true);
      }
    }
  }, [pregnancyInfo?.weeks, user?.settings?.language]);

  useEffect(() => {
    if (user && user.settings?.pushNotifications && pregnancyInfo) {
      // Play a startup chime if enabled (demo purposes)
      if (user.settings.notificationSound) {
        // NotificationService.playSound(user.settings.notificationSound);
      }
    }
  }, [user, pregnancyInfo]);

  // Expose openLogger to window for EmptyState components
  (window as any).openLogger = (date?: string) => {
    setLoggerDate(date);
    setActiveView('symptom_logger');
  };

  const handleOpenLibraryWithVideo = (v: Video) => {
    setSelectedVideoAtStart(v);
    setActiveTab('library');
  };

  if (initialLoading) {
    return (
      <div className="fixed inset-0 bg-brand-bg flex flex-col items-center justify-center z-[1000]">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-20 h-20 bg-brand-pink/10 rounded-[32px] flex items-center justify-center mb-6"
        >
          <Heart size={36} className="text-brand-pink fill-current" />
        </motion.div>
        <h1 className="font-serif text-2xl text-gray-800 mb-1">MatruSneh</h1>
        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nurturing Together</p>
      </div>
    );
  }

  if (!user?.lmpDate) {
    return <Onboarding />;
  }

  const isThirdTrimester = pregnancyInfo?.trimester === 3;

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return (
        <DashboardView 
          onOpenKicks={() => setActiveView('kick_counter')} 
          onOpenWeight={() => setActiveView('weight_tracker')} 
          onOpenLogger={() => setActiveView('symptom_logger')}
          onOpenTimer={() => setActiveView('contraction_timer')}
          onOpenNutrition={() => setActiveView('nutrition_plate')}
          onOpenAppointments={() => setActiveView('appointment_tracker')}
          onOpenLibraryWithVideo={handleOpenLibraryWithVideo}
          onOpenAmmy={() => handleOpenAmmy()}
          onOpenFoodSafety={() => setActiveView('food_safety')}
          onOpenHealth={() => setActiveView('health_dashboard')}
          onOpenAlerts={() => setActiveView('safety_screen')}
        />
      );
      case 'calendar': return <HistoryCalendar />;
      case 'community': return <CommunityForum />;
      case 'library': return (
        <ArticleLibrary 
          onBack={() => setActiveTab('home')} 
          initialVideo={selectedVideoAtStart || undefined}
          onVideoClear={() => setSelectedVideoAtStart(null)}
        />
      );
      case 'profile': return (
        <>
          <TopHeader onOpenAmmy={() => handleOpenAmmy()} onOpenHealth={() => setActiveView('health_dashboard')} />
          <ProfilePage />
        </>
      );
      default: return null;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen relative overflow-hidden bg-brand-bg transition-all">
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 left-6 right-6 z-[200] bg-gray-800 text-white p-4 rounded-2xl flex items-center justify-between shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={18} />
              <span className="text-xs font-bold">{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-[10px] uppercase font-bold opacity-60">Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      {(activeTab === 'home' || activeTab === 'profile') && activeView === 'main' && (
        <div className="px-6">
          <TopHeader onOpenAmmy={() => handleOpenAmmy()} onOpenHealth={() => setActiveView('health_dashboard')} />
        </div>
      )}

      <main className={`${(activeTab === 'calendar' || activeTab === 'community') ? 'pt-0' : 'pb-12'} min-h-[calc(100vh-200px)]`}>
        <AnimatePresence mode="wait">
          <div key={activeTab}>
            {renderContent()}
          </div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {activeView === 'kick_counter' && (
          <KickCounter onBack={() => setActiveView('main')} />
        )}
        {activeView === 'weight_tracker' && (
          <WeightTracker onBack={() => setActiveView('main')} />
        )}
        {activeView === 'symptom_logger' && (
          <SymptomLogger 
            initialDate={loggerDate} 
            onClose={() => {
              setActiveView('main');
              setLoggerDate(undefined);
            }} 
          />
        )}
        {activeView === 'contraction_timer' && (
          <ContractionTimer onBack={() => setActiveView('main')} />
        )}
        {activeView === 'nutrition_plate' && (
          <NutritionPlate onBack={() => setActiveView('main')} />
        )}
        {activeView === 'appointment_tracker' && (
          <AppointmentTracker onBack={() => setActiveView('main')} />
        )}
        {activeView === 'food_safety' && (
          <FoodSafetyGuide onBack={() => setActiveView('main')} />
        )}
        {activeView === 'health_tracker' && (
          <HealthTracker onBack={() => setActiveView('main')} />
        )}
        {activeView === 'health_alerts' && (
          <HealthAlerts onBack={() => setActiveView('main')} />
        )}
        {activeView === 'safety_screen' && (
          <SafetyScreen onBack={() => setActiveView('main')} onAskAi={handleOpenAmmy} />
        )}
        {activeView === 'health_dashboard' && (
          <HealthDashboardScreen onBack={() => setActiveView('main')} onAskAi={handleOpenAmmy} />
        )}
      </AnimatePresence>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Floating Action Button (FAB) for AI Chat */}
      <AnimatePresence>
        {activeView === 'main' && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleOpenAmmy()}
            className="fixed bottom-24 right-6 w-14 h-14 bg-brand-pink-dark text-white rounded-full shadow-2xl flex items-center justify-center z-40 group border-2 border-white"
          >
            <div className="absolute inset-0 bg-brand-pink-dark rounded-full animate-ping opacity-20" />
            <Sparkles size={28} />
            <span className="absolute right-full mr-4 bg-gray-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
              Ask Ammy AI
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* AI Chat Bottom Sheet */}
      <AnimatePresence>
        {activeView === 'ammy_ai' && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveView('main')}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            {/* Bottom Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: '10%' }} // Slides up to cover 90%
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 h-[90vh] bg-white rounded-t-[40px] z-[101] shadow-[0_-20px_50px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col"
            >
              <AmmyAssistant 
              onBack={() => setActiveView('main')} 
              messages={messages}
              isTyping={isTyping}
              suggestedReplies={suggestedReplies}
              onSendMessage={sendMessage}
            />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Milestone Modal */}
      <AnimatePresence>
        {showMilestone && pregnancyInfo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMilestone(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="relative bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl overflow-hidden text-center"
            >
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-pink/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-brand-peach/20 rounded-full blur-3xl" />
              
              <div className="relative z-10">
                <div className="w-20 h-20 bg-brand-pink/10 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3">
                  <Sparkles size={40} className="text-brand-pink" />
                </div>
                <h3 className="text-[10px] font-black text-brand-pink uppercase tracking-[0.4em] mb-2">New Milestone!</h3>
                <h4 className="text-2xl font-serif italic text-gray-800 mb-4">Week {pregnancyInfo.weeks}</h4>
                <p className="text-sm font-medium text-gray-600 leading-relaxed mb-8 italic">
                  "{WeeklyContentService.getStats(pregnancyInfo.weeks, user?.settings?.language || 'en').milestone}"
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      setShowMilestone(false);
                      handleOpenAmmy(`Tell me more about the Week ${pregnancyInfo.weeks} milestone!`);
                    }}
                    className="w-full bg-brand-pink text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-brand-pink/20"
                  >
                    Discuss with Ammy
                  </button>
                  <button 
                    onClick={() => setShowMilestone(false)}
                    className="text-[10px] font-black text-gray-400 uppercase tracking-widest py-2"
                  >
                    Maybe later
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <PregnancyProvider>
      <AppContent />
    </PregnancyProvider>
  );
}
