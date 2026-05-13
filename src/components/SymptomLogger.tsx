/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, AlertTriangle, Phone } from 'lucide-react';
import { format, parseISO, isSameDay } from 'date-fns';
import { usePregnancy } from '../context/PregnancyContext';

const SYMPTOMS = [
  { id: 'nausea', label: 'Nausea', icon: '🤢' },
  { id: 'fatigue', label: 'Fatigue', icon: '😴' },
  { id: 'headache', label: 'Headache', icon: '🤕' },
  { id: 'cravings', label: 'Cravings', icon: '🍕' },
  { id: 'backache', label: 'Back Pain', icon: '🦴' },
  { id: 'moody', label: 'Mood Swings', icon: '🎭' },
  { id: 'heartburn', label: 'Heartburn', icon: '🔥' },
  { id: 'swelling', label: 'Swelling', icon: '🦶' },
];

const DANGER_SIGNS = [
  { id: 'bleeding', label: 'Bleeding', icon: '🩸', isDanger: true },
  { id: 'severe_headache', label: 'Severe Headache', icon: '🤯', isDanger: true },
  { id: 'blurred_vision', label: 'Blurred Vision', icon: '👓', isDanger: true },
  { id: 'high_fever', label: 'High Fever', icon: '🌡️', isDanger: true },
  { id: 'severe_swelling', label: 'Hand/Face Swelling', icon: '🖐️', isDanger: true },
  { id: 'abdominal_pain', label: 'Severe Stomach Pain', icon: '⚡', isDanger: true },
];

const MOODS = [
  { id: 'happy', label: 'Happy', icon: '😊' },
  { id: 'calm', label: 'Calm', icon: '😌' },
  { id: 'tired', label: 'Tired', icon: '🥱' },
  { id: 'anxious', label: 'Anxious', icon: '😟' },
  { id: 'sad', label: 'Sad', icon: '😢' },
];

export const SymptomLogger = ({ onClose, initialDate }: { onClose: () => void, initialDate?: string }) => {
  const { user, logs, addLog } = usePregnancy();
  
  const logDate = initialDate || new Date().toISOString();
  const existingLog = logs.find(l => isSameDay(parseISO(l.date), parseISO(logDate)));

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(existingLog?.symptoms || []);
  const [selectedMood, setSelectedMood] = useState<string | null>(existingLog?.mood || null);
  const [notes, setNotes] = useState(existingLog?.notes || '');
  const [showDangerAlert, setShowDangerAlert] = useState(false);
  const [triggeredDangerSign, setTriggeredDangerSign] = useState<typeof DANGER_SIGNS[0] | null>(null);

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => {
      const news = prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id];
      
      // Check if newly selected symptom is a danger sign
      const dangerSign = DANGER_SIGNS.find(ds => ds.id === id);
      if (dangerSign && !prev.includes(id)) {
        setTriggeredDangerSign(dangerSign);
        setShowDangerAlert(true);
      }
      return news;
    });
  };

  const activeDangerSymptoms = DANGER_SIGNS.filter(ds => selectedSymptoms.includes(ds.id));

  const handleSave = () => {
    addLog({
      date: logDate,
      symptoms: selectedSymptoms,
      mood: selectedMood || undefined,
      notes: notes || undefined
    });
    onClose();
  };

  const displayDateStr = format(parseISO(logDate), 'EEEE, MMM d');

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-[100] bg-white flex flex-col"
    >
      <div className="p-6 flex justify-between items-center bg-white border-b border-gray-50">
        <div className="flex flex-col">
          <h2 className="font-serif text-2xl">{t('Daily Log', 'ದಿನದ ದಾಖಲೆ')}</h2>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{displayDateStr}</span>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
        {/* Mood Selection */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">{t('How is your mood?', 'ನಿಮ್ಮ ಸ್ಥಿತಿ ಹೇಗಿದೆ?')}</h3>
          <div className="flex justify-between">
            {MOODS.map((mood) => (
              <button 
                key={mood.id}
                onClick={() => setSelectedMood(mood.id)}
                className={`flex flex-col items-center gap-2 p-2 rounded-2xl transition-all ${selectedMood === mood.id ? 'bg-brand-pink/10 scale-110' : 'opacity-60'}`}
              >
                <span className="text-3xl">{mood.icon}</span>
                <span className={`text-[9px] font-bold uppercase tracking-widest ${selectedMood === mood.id ? 'text-brand-pink' : 'text-gray-400'}`}>
                  {t(mood.label, mood.id === 'happy' ? 'ಖುಷಿ' : mood.id === 'calm' ? 'ಶಾಂತ' : mood.id === 'tired' ? 'ದಣಿವು' : mood.id === 'anxious' ? 'ಆತಂಕ' : 'ಬೇಸರ')}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Danger Signs Section */}
        <div className="bg-red-50 rounded-[28px] p-4 border border-red-100">
          <div className="flex items-center gap-2 mb-4 px-2">
            <AlertTriangle className="text-red-500" size={16} />
            <h3 className="text-[10px] font-bold text-red-600 uppercase tracking-[0.2em]">{t('Danger Signs (Health Alerts)', 'ಅಪಾಯದ ಚಿಹ್ನೆಗಳು (ಆರೋಗ್ಯ ಎಚ್ಚರಿಕೆಗಳು)')}</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DANGER_SIGNS.map((symptom) => {
              const active = selectedSymptoms.includes(symptom.id);
              const label_kn = symptom.id === 'bleeding' ? 'ರಕ್ತಸ್ರಾವ' : 
                               symptom.id === 'severe_headache' ? 'ತೀವ್ರ ತಲೆನೋವು' :
                               symptom.id === 'blurred_vision' ? 'ಮಬ್ಬು ದೃಷ್ಟಿ' :
                               symptom.id === 'high_fever' ? 'ತೀವ್ರ ಜ್ವರ' :
                               symptom.id === 'severe_swelling' ? 'ಮುಖ/ಕೈ ಊತ' : 'ಹೊಟ್ಟೆ ನೋವು';
              return (
                <button 
                  key={symptom.id}
                  id={`danger-${symptom.id}`}
                  onClick={() => toggleSymptom(symptom.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${active ? 'bg-red-500 border-red-500 text-white translate-y-[-2px] shadow-lg shadow-red-200' : 'bg-white border-red-100 text-gray-400'}`}
                >
                  <span className="text-xl mb-1">{symptom.icon}</span>
                  <span className={`text-[7px] font-extrabold uppercase tracking-widest text-center leading-tight`}>
                    {t(symptom.label, label_kn)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Symptoms Grid */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">{t('Common Symptoms', 'ಸಾಮಾನ್ಯ ಲಕ್ಷಣಗಳು')}</h3>
          <div className="grid grid-cols-4 gap-3">
            {SYMPTOMS.map((symptom) => {
              const active = selectedSymptoms.includes(symptom.id);
              return (
                <button 
                  key={symptom.id}
                  onClick={() => toggleSymptom(symptom.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${active ? 'bg-brand-blue/10 border-brand-blue scale-105' : 'bg-gray-50 border-gray-50'}`}
                >
                  <span className="text-2xl mb-2">{symptom.icon}</span>
                  <span className={`text-[8px] font-bold uppercase tracking-widest text-center ${active ? 'text-brand-blue' : 'text-gray-400'}`}>
                    {t(symptom.label, symptom.label === 'Nausea' ? 'ವಾಕರಿಕೆ' : symptom.label === 'Fatigue' ? 'ದಣಿವು' : symptom.label === 'Headache' ? 'ತಲೆನೋವು' : symptom.label === 'Cravings' ? 'ಹಸಿವು' : symptom.label === 'Back Pain' ? 'ಬೆನ್ನು ನೋವು' : symptom.label === 'Mood Swings' ? 'ಮುಗ್ದ ಸ್ಥಿತಿ' : symptom.label === 'Heartburn' ? 'ಎದೆಯುರಿ' : 'ಊತ')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">{t('Notes', 'ಟಿಪ್ಪಣಿಗಳು')}</h3>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("Write down any thoughts or details...", "ಯಾವುದೇ ಆಲೋಚನೆಗಳು ಅಥವಾ ವಿವರಗಳನ್ನು ಬರೆಯಿರಿ...")}
            className="w-full bg-gray-50 border border-transparent rounded-3xl p-6 min-h-[120px] focus:bg-white focus:border-brand-pink/20 focus:outline-none transition-all font-medium text-gray-600"
          />
        </div>
      </div>

      <div className="p-6 bg-white border-t border-gray-50 pb-10">
        <button 
          onClick={handleSave}
          className="w-full bg-brand-pink text-white font-bold py-5 rounded-[32px] text-lg shadow-xl shadow-brand-pink/30 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <Check size={24} />
          {t('Complete Entry', 'ಮುಕ್ತಾಯಗೊಳಿಸಿ')}
        </button>
      </div>

      {/* Danger Alert Modal */}
      <AnimatePresence>
        {showDangerAlert && (
          <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 text-center">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl"
            >
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-red-50">
                <span className="text-5xl animate-bounce">{triggeredDangerSign?.icon || '⚠️'}</span>
              </div>
              <h3 className="font-serif text-3xl mb-2 text-red-600 font-bold uppercase tracking-tight">
                {t('Critical Warning!', 'ತೀವ್ರ ಎಚ್ಚರಿಕೆ!')}
              </h3>
              <div className="mb-6">
                <span className="inline-block px-4 py-1 bg-red-600 text-white text-xs font-black uppercase tracking-[0.2em] rounded-full mb-4">
                  {t(`${triggeredDangerSign?.label} Detected`, `${triggeredDangerSign?.label} ಪತ್ತೆಯಾಗಿದೆ`)}
                </span>
                <p className="text-base text-gray-700 leading-relaxed font-medium">
                  {t(
                    'This symptom is a serious danger sign for you and your baby. Please visit your doctor or the nearest hospital ',
                    'ಈ ಲಕ್ಷಣವು ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಮಗುವಿಗೆ ಗಂಭೀರವಾದ ಅಪಾಯದ ಸಂಕೇತವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಅಥವಾ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಯನ್ನು '
                  )}
                  <strong className="text-red-600 underline">
                    {t('IMMEDIATELY', 'ಕೂಡಲೇ')}
                  </strong>
                  {t('.', ' ಭೇಟಿ ನೀಡಿ.')}
                </p>
              </div>
              
              <div className="space-y-4">
                <a 
                  href="tel:108" 
                  className="w-full bg-red-600 text-white font-bold py-5 rounded-2xl shadow-lg shadow-red-200 flex items-center justify-center gap-3 active:scale-95 transition-transform text-lg"
                >
                  <Phone size={24} fill="currentColor" />
                  {t('Emergency Call (108)', 'ತಕ್ಷಣದ ಕರೆ (108)')}
                </a>
                <button 
                  onClick={() => setShowDangerAlert(false)}
                  className="w-full py-2 text-gray-400 font-bold text-xs uppercase tracking-widest"
                >
                  {t('I understand, close', 'ನನಗೆ ಅರ್ಥವಾಯಿತು, ಮುಚ್ಚಿ')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
