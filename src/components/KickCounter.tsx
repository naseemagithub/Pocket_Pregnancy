/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Play, Square, Activity, Footprints, RefreshCcw } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { EmptyState } from './EmptyState';
import { format, parseISO, startOfDay, subDays } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, ReferenceLine } from 'recharts';
import { useKickCounterViewModel } from '../hooks/useKickCounterViewModel';

const Shimmer = ({ className }: { className?: string }) => (
  <div className={`relative overflow-hidden bg-gray-100 rounded-2xl ${className}`}>
    <motion.div 
      animate={{ x: ['-100%', '100%'] }}
      transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent"
    />
  </div>
);

export const formatTimeInSeconds = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const KickCounter = ({ onBack, hideHeader = false }: { onBack: () => void, hideHeader?: boolean }) => {
  const { user } = usePregnancy();
  const {
    sessionsResource,
    isSessionActive,
    count,
    duration,
    startSession,
    addKick,
    finishSession,
    stopSession
  } = useKickCounterViewModel();

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  // Prepare chart data for last 7 days using the resource data
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    
    let totalKicks = 0;
    let totalDurationHrs = 0;

    if (sessionsResource.status === 'SUCCESS') {
      const daySessions = sessionsResource.data.filter(s => format(parseISO(s.date), 'yyyy-MM-dd') === dateStr);
      daySessions.forEach(s => {
        totalKicks += s.count;
        totalDurationHrs += s.duration / 3600;
      });
    }

    const rate = totalDurationHrs > 0 ? Math.round((totalKicks / totalDurationHrs) * 10) / 10 : 0;
    
    return {
      name: format(date, 'EEE'),
      rate: rate,
      fullDate: format(date, 'MMM d')
    };
  });

  const handleKick = () => {
    addKick();
  };

  return (
    <motion.div 
      initial={hideHeader ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`${hideHeader ? 'flex flex-col bg-brand-bg' : 'fixed inset-0 bg-brand-bg z-[60] flex flex-col p-6 pt-12'}`}
    >
      {!hideHeader && (
        <div className="flex items-center gap-4 mb-8">
          <button id="kick-back" onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-brand-pink transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="font-serif text-2xl">{t('Kick Counter', 'ಕಿಕ್ ಕೌಂಟರ್')}</h2>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center">
        {!isSessionActive ? (
          <div className="text-center px-8">
            <div className="w-24 h-24 bg-brand-pink/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Activity className="text-brand-pink" size={44} />
            </div>
            <h3 className="font-serif text-xl mb-4">{t("Track your baby's movement", "ಮಗುವಿನ ಚಲನೆಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ")}</h3>
            <p className="text-sm text-gray-500 mb-10 leading-relaxed">
              {t("Counting kicks is a great way to monitor your baby's well-being. Aim for 10 kicks in 2 hours.", "ಕಿಕ್ ಎಣಿಸುವುದು ನಿಮ್ಮ ಮಗುವಿನ ಆರೋಗ್ಯವನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಲು ಉತ್ತಮ ಮಾರ್ಗವಾಗಿದೆ. 2 ಗಂಟೆಗಳಲ್ಲಿ 10 ಕಿಕ್ ಗಳ ಗುರಿ ಇರಲಿ.")}
            </p>
            <button 
              id="start-kick-session"
              onClick={startSession}
              className="w-full bg-brand-pink text-white font-bold py-5 rounded-[32px] text-lg shadow-xl shadow-brand-pink/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Play size={20} fill="currentColor" />
              {t('Start Session', 'ಪ್ರಾರಂಭಿಸಿ')}
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className="mb-10 text-center">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-widest block mb-2">{t('Duration', 'ಸಮಯ')}</span>
              <span className="text-4xl font-mono font-medium text-gray-700">{formatTimeInSeconds(duration)}</span>
            </div>

            <motion.button 
              id="btn-kick"
              whileTap={{ scale: 0.9 }}
              onClick={handleKick}
              className="w-64 h-64 bg-white rounded-full shadow-[0_20px_60px_rgba(240,165,185,0.3)] border-8 border-brand-pink/5 flex flex-col items-center justify-center group mb-12"
            >
              <span className="text-7xl font-serif font-bold text-brand-pink group-active:scale-110 transition-transform">{count}</span>
              <span className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-[0.2em]">{t('Kicks', 'ಕಿಕ್ ಗಳು')}</span>
            </motion.button>

            <button 
              id="stop-kick-session"
              onClick={finishSession}
              className="px-10 py-4 bg-gray-100 text-gray-500 font-bold rounded-full flex items-center gap-2 hover:bg-gray-200 transition-colors"
            >
              <Square size={16} fill="currentColor" />
              {t('Finish Session', 'ಮುಕ್ತಾಯ')}
            </button>
          </div>
        )}
      </div>

      {!isSessionActive && (
        <div className="mt-8 flex-1 overflow-y-auto pb-10">
          <div className="flex justify-between items-center mb-4 px-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('History & Stats', 'ಇತಿಹಾಸ ಮತ್ತು ಅಂಕಿಅಂಶಗಳು')}</h4>
          </div>
          
          {sessionsResource.status === 'LOADING' ? (
            <div className="space-y-6">
              <Shimmer className="h-48 w-full" />
              <div className="grid grid-cols-1 gap-3">
                <Shimmer className="h-16 w-full" />
                <Shimmer className="h-16 w-full" />
                <Shimmer className="h-16 w-full" />
              </div>
            </div>
          ) : sessionsResource.status === 'ERROR' ? (
            <div className="py-12 text-center px-6">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity size={32} />
              </div>
              <p className="text-sm text-gray-600 mb-6 font-medium leading-relaxed">{sessionsResource.message}</p>
              <button 
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 mx-auto text-brand-pink font-black text-[10px] uppercase tracking-widest bg-brand-pink/5 px-6 py-3 rounded-full hover:bg-brand-pink/10 transition-colors"
              >
                <RefreshCcw size={14} />
                Try Again
              </button>
            </div>
          ) : sessionsResource.status === 'SUCCESS' && sessionsResource.data.length === 0 ? (
            <div className="py-8">
              <EmptyState 
                icon={Footprints}
                title={t("First Movements", "ಮೊದಲ ಚಲನೆಗಳು")}
                description={t("Your journey starts here! Record your baby's first kick.", "ನಿಮ್ಮ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ! ಮಗುವಿನ ಮೊದಲ ಕಿಕ್ ಅನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಿ.")}
              />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Kick Chart */}
              <div className="soft-card bg-white h-48 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('Kicks per Hour (Last 7 Days)', 'ಕಿಕ್ ದರ (ಕಳೆದ 7 ದಿನಗಳು)')}</h5>
                </div>
                <div className="h-28 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F9FAFB" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 9, fontWeight: 700, fill: '#9CA3AF' }}
                      />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: '#FDF2F8' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-white p-2 rounded-lg shadow-xl border border-brand-pink/10 text-[10px]">
                                <p className="font-black text-brand-pink uppercase mb-1">{payload[0].payload.fullDate}</p>
                                <p className="font-bold text-gray-600">{payload[0].value} kicks/hr</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.rate > 0 ? (entry.rate >= 10 ? '#10b981' : '#ff729f') : '#E5E7EB'} 
                          />
                        ))}
                      </Bar>
                      <ReferenceLine y={10} stroke="#10b981" strokeDasharray="3 3" label={{ position: 'right', value: 'Safe Zone', fill: '#10b981', fontSize: 8, fontWeight: 'bold' }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Stats Table */}
              <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-50">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="px-4 py-3">{t('Date', 'ದಿನಾಂಕ')}</th>
                      <th className="px-4 py-3">{t('Kicks', 'ಕಿಕ್')}</th>
                      <th className="px-4 py-3">{t('Rate (K/hr)', 'ದರ (ಕಿ/ಗಂ)')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {sessionsResource.status === 'SUCCESS' && sessionsResource.data.slice(0, 7).map((session) => {
                      const hourlyRate = Math.round((session.count / (session.duration / 3600)) * 10) / 10;
                      return (
                        <tr key={session.id} className="text-xs">
                          <td className="px-4 py-3 font-medium text-gray-700">
                             {format(parseISO(session.date), 'MMM d')}
                          </td>
                          <td className="px-4 py-3 font-bold text-brand-pink">
                            {session.count}
                          </td>
                          <td className="px-4 py-3 text-gray-500">
                            {isFinite(hourlyRate) ? hourlyRate : '--'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3">
                <h5 className="text-[10px] font-bold text-gray-300 uppercase tracking-widest px-2">{t('Recent Sessions', 'ಇತ್ತೀಚಿನ ಸೆಷನ್ ಗಳು')}</h5>
                {sessionsResource.status === 'SUCCESS' && sessionsResource.data.slice(0, 3).map((session) => (
                  <div key={session.id} className="soft-card !p-4 flex justify-between items-center bg-white">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">{format(parseISO(session.date), 'MMM d, h:mm a')}</span>
                      <span className="text-sm font-medium text-gray-700">{Math.floor(session.duration / 60)}{t('m', 'ನಿಂ')} {session.duration % 60}{t('s duration', 'ಸೆ ಸಮಯದಲ್ಲಿ')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-serif font-bold text-brand-pink">{session.count}</span>
                      <Activity size={14} className="text-brand-pink opacity-50" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
