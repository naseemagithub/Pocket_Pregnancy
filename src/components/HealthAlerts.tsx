/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, AlertTriangle, Phone, ChevronRight, Info, AlertOctagon, HeartPulse, Brain, Eye, Droplets } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';

const RED_FLAGS = [
  { id: 'bleeding', icon: Droplets, title: 'Vaginal Bleeding', title_kn: 'ಯೋನಿ ರಕ್ತಸ್ರಾವ', severity: 'critical' },
  { id: 'vision', icon: Eye, title: 'Blurred Vision / Floaters', title_kn: 'ಮಸುಕಾದ ದೃಷ್ಟಿ', severity: 'critical' },
  { id: 'headache', icon: Brain, title: 'Severe Headache', title_kn: 'ತೀವ್ರ ತಲೆನೋವು', severity: 'critical' },
  { id: 'swelling', icon: AlertTriangle, title: 'Sudden Swelling (Face/Hands)', title_kn: 'ಮುಖ/ಕೈಗಳಲ್ಲಿ ಹಠಾತ್ ಊತ', severity: 'critical' },
  { id: 'movement', icon: HeartPulse, title: 'Reduced Baby Movement', title_kn: 'ಮಗುವಿನ ಚಲನೆ ಕಡಿಮೆಯಾಗುವುದು', severity: 'critical' },
  { id: 'cramps', icon: AlertTriangle, title: 'Severe Abdominal Pain', title_kn: 'ತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು', severity: 'critical' },
];

export const HealthAlerts = ({ onBack }: { onBack: () => void }) => {
  const { user } = usePregnancy();
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [showEmergency, setShowEmergency] = useState(false);

  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleCheck = () => {
    if (selectedSymptoms.length > 0) {
      setShowEmergency(true);
    }
  };

  if (showEmergency) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed inset-0 bg-red-600 z-[100] flex flex-col items-center justify-center p-8 text-white text-center"
      >
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-8"
        >
          <AlertOctagon size={48} />
        </motion.div>
        
        <h2 className="text-3xl font-serif italic mb-4">{t('Emergency Action Needed', 'ತುರ್ತು ಕ್ರಮದ ಅಗತ್ಯವಿದೆ')}</h2>
        <p className="text-lg opacity-90 mb-8 leading-relaxed">
          {t('You have selected critical symptoms. Please contact your doctor or visit the nearest hospital immediately.', 'ನೀವು ಕೆಲವು ಗಂಭೀರ ಲಕ್ಷಣಗಳನ್ನು ಗುರುತಿಸಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ.')}
        </p>

        <div className="w-full space-y-4 max-w-sm">
          <a 
            href="tel:108" // Common emergency number in India, or placeholder
            className="w-full bg-white text-red-600 font-black py-5 rounded-[24px] shadow-2xl flex items-center justify-center gap-3 uppercase tracking-widest"
          >
            <Phone size={24} fill="currentColor" />
            {t('Call Emergency (108)', 'ತಕ್ಷಣ ಕರೆ ಮಾಡಿ (108)')}
          </a>
          
          <button 
            onClick={() => setShowEmergency(false)}
            className="w-full bg-white/10 border border-white/20 py-4 rounded-[24px] font-bold text-sm tracking-widest uppercase"
          >
            {t('Go Back', 'ಹಿಂದೆ ಹೋಗಿ')}
          </button>
        </div>

        <p className="mt-12 text-[10px] font-medium opacity-60 uppercase tracking-widest">
          {t('This is not a substitute for professional medical advice.', 'ಇದು ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆಗೆ ಬದಲಿಯಾಗಿಲ್ಲ.')}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed inset-0 bg-brand-bg z-[60] flex flex-col p-6 pt-12 overflow-y-auto"
    >
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-serif text-2xl">{t('Red Flag Symptoms', 'ಕೆಂಪು ಬಾವುಟ ಲಕ್ಷಣಗಳು')}</h2>
      </div>

      <div className="bg-red-50 border border-red-100 rounded-[28px] p-6 mb-8 flex gap-4 items-start">
        <div className="w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
          <Info size={20} />
        </div>
        <div>
          <h3 className="font-bold text-red-700 mb-1">{t('What are Red Flags?', 'ಕೆಂಪು ಬಾವುಟ ಅಂದರೆ ಏನು?')}</h3>
          <p className="text-xs text-red-600 leading-relaxed italic opacity-80">
            {t('These are critical symptoms that require immediate medical attention. If you experience any of these, call your healthcare provider.', 'ಇವು ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ಗಮನ ಅಗತ್ಯವಿರುವ ಗಂಭೀರ ಲಕ್ಷಣಗಳಾಗಿವೆ. ಇವುಗಳಲ್ಲಿ ಯಾವುದಾದರೂ ಕಂಡುಬಂದಲ್ಲಿ, ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ.')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-10">
        {RED_FLAGS.map((flag) => {
          const isSelected = selectedSymptoms.includes(flag.id);
          return (
            <motion.button
              key={flag.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleSymptom(flag.id)}
              className={`p-5 rounded-[24px] border flex items-center justify-between transition-all ${
                isSelected 
                  ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/20' 
                  : 'bg-white border-gray-100 text-gray-700 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-4 text-left">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isSelected ? 'bg-white/20' : 'bg-red-50 text-red-500'}`}>
                  <flag.icon size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{t(flag.title, flag.title_kn)}</h4>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-white/60' : 'text-red-400'}`}>
                    {t('Immediate Attention', 'ತಕ್ಷಣದ ಗಮನ')}
                  </span>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-white bg-white text-red-500' : 'border-gray-200'}`}>
                {isSelected && <ChevronRight size={14} strokeWidth={4} />}
              </div>
            </motion.button>
          );
        })}
      </div>

      <button 
        onClick={handleCheck}
        disabled={selectedSymptoms.length === 0}
        className="w-full bg-red-600 text-white font-black py-5 rounded-[24px] shadow-xl shadow-red-600/20 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale uppercase tracking-widest text-sm"
      >
        {t('I need help', 'ನನಗೆ ಸಹಾಯ ಬೇಕು')}
      </button>

      <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-8 px-8">
        {t('Always consult a medical professional for pregnancy concerns.', 'ಗರ್ಭಾವಸ್ಥೆಯ ಕಾಳಜಿಗಳಿಗಾಗಿ ಯಾವಾಗಲೂ ವೈದ್ಯಕೀಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಿ.')}
      </p>
    </motion.div>
  );
};
