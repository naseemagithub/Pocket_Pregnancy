/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Calendar, Plus, Trash2, Clock, MapPin, Syringe, ScanLine, Stethoscope, BellRing, Repeat, Sparkles, ChevronRight } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { format, parseISO, differenceInDays } from 'date-fns';
import { EmptyState } from './EmptyState';
import { NotificationService } from '../services/NotificationService';

import { AmmyAI } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export const AppointmentTracker = ({ onBack }: { onBack: () => void }) => {
  const { user, appointments, addAppointment, deleteAppointment, pregnancyInfo } = usePregnancy();
  const [showAdd, setShowAdd] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<string | null>(null);

  const handleFetchQuestions = async () => {
    setLoadingQuestions(true);
    const questions = await AmmyAI.generateDoctorQuestions(pregnancyInfo?.weeks || 1, []);
    setGeneratedQuestions(questions);
    setLoadingQuestions(false);
  };
  const [newAppt, setNewAppt] = useState({
    title: '',
    date: '',
    type: 'checkup' as 'scan' | 'vaccination' | 'checkup',
    notes: '',
    remindAt: '09:00',
    repeat: 'none' as 'none' | 'daily' | 'weekly'
  });

  const handleAdd = () => {
    if (!newAppt.title || !newAppt.date) return;
    addAppointment(newAppt);
    
    // Play selected notification sound as feedback
    if (user?.settings?.notificationSound) {
      NotificationService.playSound(user.settings.notificationSound);
    }
    
    setShowAdd(false);
    setNewAppt({ 
      title: '', 
      date: '', 
      type: 'checkup', 
      notes: '', 
      remindAt: '09:00',
      repeat: 'none'
    });
  };

  const getDaysRemaining = (dateStr: string) => {
    const diff = differenceInDays(parseISO(dateStr), new Date());
    return diff;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'scan': return <ScanLine size={18} />;
      case 'vaccination': return <Syringe size={18} />;
      default: return <Stethoscope size={18} />;
    }
  };

  const handleReschedule = (id: string, newDate: string) => {
    const appt = appointments.find(a => a.id === id);
    if (!appt) return;
    deleteAppointment(id);
    addAppointment({
      ...appt,
      date: newDate
    });
    alert('Appointment rescheduled! Reminder updated to 24h before.');
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        alert('Notifications enabled! We will remind you 24h before your checkups.');
      }
    }
  };

  const upcomingAppointments = appointments.filter(a => getDaysRemaining(a.date) >= 0);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="fixed inset-0 bg-brand-bg z-[60] flex flex-col p-6 pt-12 overflow-y-auto"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button id="appt-back" onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-brand-pink transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="font-serif text-2xl">Check-ups</h2>
        </div>
        <button 
          id="btn-add-appt"
          onClick={() => setShowAdd(true)}
          className="w-10 h-10 bg-brand-pink text-white rounded-full flex items-center justify-center shadow-lg shadow-brand-pink/30"
        >
          <Plus size={20} />
        </button>
      </div>

      {upcomingAppointments.length > 0 && (
        <div className="mb-10 text-center px-1">
          {(() => {
            const next = [...upcomingAppointments].sort((a, b) => getDaysRemaining(a.date) - getDaysRemaining(b.date))[0];
            const days = getDaysRemaining(next.date);
            const color = days <= 1 ? 'text-red-500' : days <= 3 ? 'text-amber-500' : 'text-emerald-500';
            const strokeColor = days <= 1 ? '#ef4444' : days <= 3 ? '#f59e0b' : '#10b981';
            const bgColor = days <= 1 ? 'bg-red-50' : days <= 3 ? 'bg-amber-50' : 'bg-emerald-50/50';
            
            return (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`${bgColor} p-8 rounded-[40px] flex flex-col items-center border border-white shadow-sm relative overflow-hidden`}
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  {getTypeIcon(next.type)}
                </div>
                <div className="relative w-36 h-36 flex items-center justify-center mb-4">
                  <svg className="w-full h-full -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      stroke="currentColor"
                      strokeWidth="10"
                      fill="transparent"
                      className="text-gray-200/30"
                    />
                    <motion.circle
                      cx="72"
                      cy="72"
                      r="60"
                      stroke={strokeColor}
                      strokeWidth="10"
                      fill="transparent"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: "377 377", strokeDashoffset: 377 }}
                      animate={{ strokeDashoffset: 377 - (377 * Math.min(1, Math.max(0, (7 - days) / 7))) }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-5xl font-black ${color}`}>{days}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500/50 mt-1">Days Left</span>
                  </div>
                </div>
                <h3 className="font-serif text-xl text-gray-800 mb-2">{next.title}</h3>
                <div className="flex items-center gap-2 text-[11px] font-bold text-brand-pink/60 bg-white/40 px-4 py-2 rounded-full">
                  <Calendar size={14} className="text-brand-pink" />
                  {format(parseISO(next.date), 'EEEE, MMM d')}
                </div>
              </motion.div>
            );
          })()}
        </div>
      )}

      <div className="space-y-6">
        <button 
          onClick={handleFetchQuestions}
          disabled={loadingQuestions}
          className="w-full p-6 rounded-3xl bg-gradient-to-r from-brand-pink/10 to-brand-peach/10 border border-brand-pink/20 flex items-center justify-between group overflow-hidden relative"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-pink shadow-sm">
              <Sparkles size={24} className={loadingQuestions ? 'animate-spin' : ''} />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black text-brand-pink uppercase tracking-widest">Doctor Prep</p>
              <p className="text-sm font-bold text-gray-700">Questions for Week {pregnancyInfo?.weeks}</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-brand-pink/40" />
          <div className="w-20 h-20 bg-brand-pink/5 absolute -right-4 -bottom-4 rounded-full blur-xl group-hover:scale-150 transition-transform" />
        </button>

        {generatedQuestions && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 rounded-[32px] bg-gray-900 text-white shadow-2xl relative"
          >
            <button 
              onClick={() => setGeneratedQuestions(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white"
            >
              <Trash2 size={16} />
            </button>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} className="text-brand-pink" />
              <span className="text-[9px] font-black uppercase tracking-widest text-brand-pink italic">Expert AI Suggestions</span>
            </div>
            <div className="text-[11px] font-medium leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{generatedQuestions}</ReactMarkdown>
            </div>
          </motion.div>
        )}

        {upcomingAppointments.length === 0 ? (
          <div className="py-12">
            <EmptyState 
              icon={Calendar}
              title="No upcoming visits"
              description="Keep track of your scans and vaccinations here."
              action={{
                label: "Add Appointment",
                onClick: () => setShowAdd(true)
              }}
            />
          </div>
        ) : (
          upcomingAppointments.map((appt) => {
            const daysRemaining = getDaysRemaining(appt.date);
            return (
              <div key={appt.id} className="soft-card relative overflow-hidden bg-white">
                <div className="absolute top-0 left-0 w-1 h-full bg-brand-pink" />
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-pink/10 text-brand-pink flex items-center justify-center">
                      {getTypeIcon(appt.type)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-700">{appt.title}</h4>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{appt.type}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-brand-pink">
                      {daysRemaining === 0 ? 'Today' : daysRemaining}
                    </span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">
                      {daysRemaining === 0 ? '' : daysRemaining === 1 ? 'Day Left' : 'Days Away'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock size={14} className="text-gray-300" />
                    {format(parseISO(appt.date), 'EEEE, MMM d, yyyy')}
                  </div>
                  {appt.remindAt && (
                    <div className="flex items-center gap-1">
                      <BellRing size={14} className="text-brand-pink/60" />
                      {appt.remindAt}
                    </div>
                  )}
                  {appt.repeat !== 'none' && (
                    <div className="flex items-center gap-1 text-brand-blue font-bold uppercase text-[9px]">
                      <Repeat size={14} />
                      {appt.repeat}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-end">
                   <p className="text-xs text-gray-500 italic">{appt.notes || 'No notes added'}</p>
                   <div className="flex items-center gap-2">
                     <input 
                       type="date"
                       className="text-[10px] bg-gray-50 border-none rounded p-1 focus:ring-1 focus:ring-brand-pink"
                       onChange={(e) => handleReschedule(appt.id, e.target.value)}
                     />
                     <button 
                       id={`delete-${appt.id}`}
                       onClick={() => deleteAppointment(appt.id)}
                       className="p-2 text-gray-300 hover:text-red-400 transition-colors"
                     >
                       <Trash2 size={16} />
                     </button>
                   </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 w-full max-w-sm shadow-2xl"
            >
              <h3 className="font-serif text-2xl mb-6 text-center">New Appointment</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Title</label>
                  <input 
                    type="text"
                    value={newAppt.title}
                    onChange={(e) => setNewAppt({...newAppt, title: e.target.value})}
                    placeholder="e.g. 20 Week Anomaly Scan"
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-pink/20 outline-none"
                  />
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Date</label>
                  <input 
                    type="date"
                    value={newAppt.date}
                    onChange={(e) => setNewAppt({...newAppt, date: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-pink/20 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['scan', 'vaccination', 'checkup'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setNewAppt({...newAppt, type: t as any})}
                        className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border-2 transition-all ${
                          newAppt.type === t ? 'bg-brand-pink/10 border-brand-pink text-brand-pink' : 'bg-gray-50 border-transparent text-gray-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Remind Me At</label>
                  <input 
                    type="time"
                    value={newAppt.remindAt}
                    onChange={(e) => setNewAppt({...newAppt, remindAt: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-pink/20 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Repeat Reminder</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['none', 'daily', 'weekly'].map((r) => (
                      <button
                        key={r}
                        onClick={() => setNewAppt({...newAppt, repeat: r as any})}
                        className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border-2 transition-all ${
                          newAppt.repeat === r ? 'bg-brand-blue/10 border-brand-blue text-brand-blue' : 'bg-gray-50 border-transparent text-gray-400'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block px-2">Notes</label>
                  <textarea 
                    value={newAppt.notes}
                    onChange={(e) => setNewAppt({...newAppt, notes: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-pink/20 outline-none h-24 resize-none"
                    placeholder="Doc mentioned checking iron levels..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button 
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-4 text-gray-400 font-bold text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAdd}
                  disabled={!newAppt.title || !newAppt.date}
                  className="flex-1 bg-brand-pink text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-pink/20 disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
