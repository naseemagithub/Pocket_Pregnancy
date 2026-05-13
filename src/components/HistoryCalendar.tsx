/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, parseISO, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight, Smile, Activity, ClipboardList } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { EmptyState } from './EmptyState';

export const HistoryCalendar = () => {
  const { user, logs } = usePregnancy();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const selectedLog = useMemo(() => {
    if (!selectedDate) return null;
    return logs.find(log => isSameDay(parseISO(log.date), selectedDate));
  }, [selectedDate, logs]);

  const hasLogOnDay = (date: Date) => {
    return logs.some(log => isSameDay(parseISO(log.date), date));
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const weekDays = lang === 'kn' ? ['ಭಾ', 'ಸೋ', 'ಮಂ', 'ಬು', 'ಗು', 'ಶು', 'ಶ'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const openLogForDate = (date: Date) => {
    (window as any).openLogger?.(date.toISOString());
  };

  return (
    <div className="flex flex-col h-full bg-brand-bg">
      <div className="bg-white rounded-b-[40px] shadow-sm p-6 pt-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-serif text-2xl text-gray-800">{format(currentDate, 'MMMM yyyy')}</h2>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
              <ChevronLeft size={20} />
            </button>
            <button onClick={nextMonth} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 mb-4">
          {weekDays.map((day, i) => (
            <span key={`${day}-${i}`} className="text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest">{day}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2">
          {/* Calendar grid padding for start of month */}
          {Array.from({ length: startOfMonth(currentDate).getDay() }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          
          {daysInMonth.map((day) => {
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const today = isToday(day);
            const logged = hasLogOnDay(day);

            return (
              <button 
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`relative flex flex-col items-center justify-center h-12 rounded-2xl transition-all ${isSelected ? 'bg-brand-pink text-white shadow-lg shadow-brand-pink/30' : 'text-gray-600'}`}
              >
                <span className={`text-sm font-bold ${today && !isSelected ? 'text-brand-pink' : ''}`}>
                  {format(day, 'd')}
                </span>
                {logged && !isSelected && (
                  <div className="absolute bottom-2 w-1 h-1 rounded-full bg-brand-pink/50" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">
            {selectedDate ? format(selectedDate, lang === 'kn' ? 'EEEE, MMM d' : 'EEEE, MMM d, yyyy') : t('Select a date', 'ದಿನಾಂಕ ಆಯ್ಕೆ ಮಾಡಿ')}
          </h3>
          {selectedDate && (
            <button 
              onClick={() => openLogForDate(selectedDate)}
              className="text-[10px] font-bold text-brand-pink uppercase tracking-widest bg-brand-pink/10 px-3 py-1 rounded-full"
            >
              {selectedLog ? t('Edit Log', 'ಬದಲಾಯಿಸಿ') : t('Add Log', 'ಸೇರಿಸಿ')}
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {selectedLog ? (
            <motion.div 
              key={selectedLog.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="soft-card flex items-center gap-4 bg-white/50 backdrop-blur-sm border border-white">
                <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-2xl">
                  {selectedLog.mood === 'happy' ? '😊' : selectedLog.mood === 'sad' ? '😢' : selectedLog.mood === 'tired' ? '🥱' : selectedLog.mood === 'anxious' ? '😟' : '😌'}
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('Daily Mood', 'ಇಂದಿನ ಸ್ಥಿತಿ')}</h4>
                  <p className="text-lg font-serif italic text-gray-800 capitalize">
                    {selectedLog.mood ? t(selectedLog.mood, selectedLog.mood === 'happy' ? 'ಖುಷಿ' : selectedLog.mood === 'calm' ? 'ಶಾಂತ' : selectedLog.mood === 'tired' ? 'ದಣಿವು' : selectedLog.mood === 'anxious' ? 'ಆತಂಕ' : 'ಬೇಸರ') : t('Calm', 'ಶಾಂತ')}
                  </p>
                </div>
              </div>

              {selectedLog.symptoms.length > 0 && (
                <div className="soft-card bg-white/50 backdrop-blur-sm border border-white">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">{t('Symptoms', 'ಲಕ್ಷಣಗಳು')}</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLog.symptoms.map((s, idx) => (
                      <span key={`${s}-${idx}`} className="px-3 py-1 bg-brand-blue/10 text-brand-blue-dark text-[10px] font-bold uppercase rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedLog.notes && (
                <div className="soft-card bg-white/50 backdrop-blur-sm border border-white">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t('Notes', 'ಟಿಪ್ಪಣಿಗಳು')}</h4>
                  <p className="text-sm text-gray-600 leading-relaxed italic">"{selectedLog.notes}"</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="no-log"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12"
            >
              <EmptyState 
                icon={ClipboardList}
                title={t("No logs yet", "ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ")}
                description={t("Your journey starts here! Record how you're feeling today.", "ನಿಮ್ಮ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ! ಇಂದು ನಿಮ್ಮ ಅನಿಸಿಕೆಗಳನ್ನು ದಾಖಲಿಸಿ.")}
                action={{
                  label: t("Log Symptoms", "ಲಕ್ಷಣಗಳನ್ನು ದಾಖಲಿಸಿ"),
                  onClick: () => selectedDate && openLogForDate(selectedDate)
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
