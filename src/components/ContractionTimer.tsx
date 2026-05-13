/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Play, Square, AlertTriangle, History, Trash2, Clock, Timer, Activity } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { EmptyState } from './EmptyState';
import { format, parseISO, differenceInMinutes, differenceInSeconds } from 'date-fns';
import { Contraction } from '../types';

export const ContractionTimer = ({ onBack }: { onBack: () => void }) => {
  const { contractions, addContraction, clearContractions } = usePregnancy();
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = window.setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const toggleTimer = () => {
    if (!isActive) {
      // Start
      const now = new Date();
      setStartTime(now);
      setDuration(0);
      setIsActive(true);
    } else {
      // Stop
      if (startTime) {
        const endTime = new Date();
        const lastContraction = contractions[0];
        let frequency: number | undefined;

        if (lastContraction) {
          frequency = Math.floor((startTime.getTime() - new Date(lastContraction.startTime).getTime()) / 1000);
        }

        addContraction({
          id: Date.now().toString(),
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          duration,
          frequency
        });
      }
      setIsActive(false);
      setStartTime(null);
    }
  };

  const formatSeconds = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}m ${secs}s`;
  };

  // 5-1-1 Rule check: 5 mins apart, 1 min long, for 1 hour
  const alertInfo = useMemo(() => {
    if (contractions.length < 5) return null;
    
    // Take the last 5 contractions
    const last5 = contractions.slice(0, 5);
    
    // 1. Check if they were all in the last hour
    const allInLastHour = last5.every(c => 
      differenceInMinutes(new Date(), parseISO(c.startTime)) <= 60
    );
    if (!allInLastHour) return null;

    // 2. Duration Check: Are they at least 1 minute (60s) long?
    // We'll allow a small buffer (e.g., 50s) to be safe, but the prompt says 1 min.
    const longEnough = last5.every(c => c.duration >= 55); 
    if (!longEnough) return null;

    // 3. Frequency Check: Occurring approx every 5 minutes (300s)
    const validFrequencies = last5.filter(c => c.frequency !== undefined);
    if (validFrequencies.length < 4) return null; // Need enough frequency data
    
    const avgFrequency = validFrequencies.reduce((acc, curr) => acc + (curr.frequency || 0), 0) / validFrequencies.length;

    if (avgFrequency <= 305) { // 5 minutes (300s) with tiny buffer
      return {
        title: "5-1-1 Pattern Detected",
        message: "Your contractions are consistent (5 mins apart, 1 min long). This may indicate active labor. Please contact your doctor or midwife immediately."
      };
    }
    return null;
  }, [contractions]);

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-[#F0F7FF] z-[90] flex flex-col"
    >
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-6 pt-12 flex justify-between items-center bg-white/80 backdrop-blur-md rounded-b-[40px] shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400">
              <ArrowLeft size={24} />
            </button>
            <h2 className="font-serif text-2xl text-gray-800">Contraction Timer</h2>
          </div>
          <button 
            onClick={() => { if(confirm('Clear history?')) clearContractions(); }} 
            className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-400 transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-32">
          {/* 5-1-1 Alert */}
          <AnimatePresence>
            {alertInfo && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="mb-8 p-6 bg-red-100/50 border-2 border-red-100 rounded-[32px] flex flex-col items-center text-center shadow-xl shadow-red-200/20"
              >
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-4 animate-pulse">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs mb-2">{alertInfo.title}</h3>
                <p className="text-sm text-red-700 font-bold leading-relaxed">
                  {alertInfo.message}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timer Display */}
          <div className="flex flex-col items-center py-10">
            <div className="text-center mb-10">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] block mb-2">Current Duration</span>
              <span className="text-7xl font-mono font-bold text-gray-900 tracking-tighter">
                {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
              </span>
            </div>

            <motion.button 
              id="btn-contraction"
              onClick={toggleTimer}
              whileTap={{ scale: 0.92 }}
              animate={isActive ? { boxShadow: "0 0 50px rgba(239, 68, 68, 0.2)" } : {}}
              className={`w-64 h-64 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl relative overflow-hidden ${
                isActive 
                  ? 'bg-red-400 text-white border-[12px] border-white/50' 
                  : 'bg-white text-blue-400 border-[12px] border-white'
              }`}
            >
              {isActive && (
                <motion.div 
                  initial={{ scale: 0, opacity: 0.6 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="absolute inset-0 bg-white"
                />
              )}
              <span className="relative z-10 text-2xl font-bold uppercase tracking-[0.4em] font-serif">
                {isActive ? 'STOP' : 'START'}
              </span>
              <Timer size={28} className={`mt-4 relative z-10 ${isActive ? 'text-white' : 'text-blue-300'}`} />
            </motion.button>
          </div>

          {/* History */}
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6 px-2">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-[0.2em]">History</h3>
              {contractions.length > 0 && (
                <span className="text-[10px] font-bold text-white bg-blue-400 px-3 py-1 rounded-full uppercase tracking-wider">
                  {contractions.length} Records
                </span>
              )}
            </div>

            <div className="space-y-4">
              {contractions.length === 0 ? (
                <div className="py-8">
                  <EmptyState 
                    icon={Activity}
                    title="No contractions yet"
                    description="When you feel a contraction, press the button above to start timing."
                  />
                </div>
              ) : (
                contractions.map((c, i) => (
                  <div key={c.id} className="soft-card !p-5 flex justify-between items-center bg-white/80 border-none shadow-sm group hover:shadow-md transition-shadow">
                    <div className="flex gap-4 items-center">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-white transition-colors">
                        <Clock size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          {format(parseISO(c.startTime), 'MMM d, h:mm a')}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm font-bold text-gray-700">Duration: {formatSeconds(c.duration)}</span>
                          {c.frequency && (
                            <span className="text-xs text-blue-500 font-bold bg-blue-50 px-2 py-0.5 rounded-lg">Freq: {formatSeconds(c.frequency)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
