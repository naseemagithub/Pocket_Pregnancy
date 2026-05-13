import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  AlertTriangle, 
  Phone, 
  CheckCircle2, 
  AlertCircle,
  Stethoscope,
  ShieldAlert,
  Info,
  Mail,
  Sparkles
} from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';

const DANGER_SIGNS = [
  { id: 'vaginal_bleeding', label: 'Vaginal Bleeding', labelKn: 'ಯೋನಿ ರಕ್ತಸ್ರಾವ' },
  { id: 'severe_abdominal_pain', label: 'Severe Abdominal Pain', labelKn: 'ತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು' },
  { id: 'blurred_vision', label: 'Blurred Vision / Severe Headache', labelKn: 'ಮಸುಕಾದ ದೃಷ್ಟಿ / ತೀವ್ರ ತಲೆನೋವು' },
  { id: 'swelling_face_hands', label: 'Swelling of Face and Hands', labelKn: 'ಮುಖ ಮತ್ತು ಕೈಗಳ ಊತ' },
  { id: 'decreased_fetal_movement', label: 'Decreased Fetal Movement', labelKn: 'ಮಗುವಿನ ಚಲನೆ ಕಡಿಮೆಯಾಗುವುದು' },
  { id: 'high_fever', label: 'High Fever', labelKn: 'ತೀವ್ರ ಜ್ವರ' },
  { id: 'leaking_fluid', label: 'Leaking Fluid', labelKn: 'ದ್ರವ ಸೋರಿಕೆ' },
];

export const SafetyScreen = ({ onBack, onAskAi }: { onBack: () => void, onAskAi: (query: string) => void }) => {
  const { user, pregnancyInfo } = usePregnancy();
  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const [checkedSigns, setCheckedSigns] = useState<Set<string>>(new Set());

  const toggleSign = (id: string) => {
    const next = new Set(checkedSigns);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCheckedSigns(next);
  };

  const hasSigns = checkedSigns.size > 0;

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="fixed inset-0 bg-brand-bg z-50 flex flex-col overflow-hidden"
    >
      <div className="pt-12 pb-6 px-6 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-10 h-10 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="font-serif text-xl text-gray-800">{t('Safety Hub', 'ಸುರಕ್ಷತಾ ಕೇಂದ್ರ')}</h2>
        </div>
        <div className="w-10 h-10 bg-red-50 rounded-2xl flex items-center justify-center text-red-500">
          <ShieldAlert size={20} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {/* Emergency Contacts Section */}
        <div className="mb-8 p-1">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">{t('Emergency Contacts', 'ತುರ್ತು ಸಂಪರ್ಕಗಳು')}</h3>
          <div className="grid grid-cols-2 gap-4">
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={() => window.open('tel:108')}
              className="bg-white p-5 rounded-[32px] border-2 border-red-50 shadow-sm flex flex-col gap-3 text-left"
            >
              <div className="w-10 h-10 bg-red-500 text-white rounded-2xl flex items-center justify-center">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest leading-none mb-1">Ambulance</p>
                <p className="text-xl font-black text-gray-800 tracking-tight">108</p>
              </div>
            </motion.button>

            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={() => window.open('tel:08012345678')}
              className="bg-white p-5 rounded-[32px] border-2 border-emerald-50 shadow-sm flex flex-col gap-3 text-left"
            >
              <div className="w-10 h-10 bg-emerald-500 text-white rounded-2xl flex items-center justify-center">
                <Stethoscope size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-1">Clinic</p>
                <p className="text-xl font-black text-gray-800 tracking-tight">Call Dr.</p>
              </div>
            </motion.button>
          </div>
        </div>

        <div className="soft-card !bg-brand-blue-dark text-white mb-8 border-none relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 transition-transform group-hover:scale-110">
            <ShieldAlert size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={16} className="text-brand-peach" />
              <span className="text-[10px] font-black uppercase tracking-widest text-brand-peach">{t('Safety Tip', 'ಸುರಕ್ಷತಾ ಸಲಹೆ')}</span>
            </div>
            <p className="text-sm font-medium leading-relaxed italic opacity-90 pr-12">
              {t('Avoid lifting heavy weights and ensure you have your hospital bag ready by Week 34.', 'ತೂಕ ಎತ್ತುವುದನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು 34ನೇ ವಾರದ ವೇಳೆಗೆ ನಿಮ್ಮ ಆಸ್ಪತ್ರೆಯ ಬ್ಯಾಗ್ ಅನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.')}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">{t('Danger Signs Checklist', 'ಅಪಾಯದ ಚಿಹ್ನೆಗಳ ಪಟ್ಟಿ')}</h3>
          <div className="space-y-4">
            <div className="space-y-3">
              {DANGER_SIGNS.map((sign) => {
                const isChecked = checkedSigns.has(sign.id);
                return (
                  <motion.button
                    key={sign.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleSign(sign.id)}
                    className={`w-full p-4 rounded-[28px] border-2 flex items-center justify-between transition-all ${
                      isChecked 
                        ? 'border-red-500 bg-red-50' 
                        : 'border-white bg-white shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                        isChecked ? 'bg-red-500 border-red-500' : 'border-gray-100 bg-white'
                      }`}>
                        {isChecked && <CheckCircle2 size={12} className="text-white" />}
                      </div>
                      <span className={`text-[13px] font-bold text-left ${isChecked ? 'text-red-900' : 'text-gray-700'}`}>
                        {t(sign.label, sign.labelKn)}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Emergency Email Alert Simulation */}
            {checkedSigns.size > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-red-600 rounded-[32px] text-white shadow-xl shadow-red-600/20"
              >
                <div className="flex gap-4 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm uppercase tracking-widest">{t('Doctor Alert', 'ವೈದ್ಯರಿಗೆ ಎಚ್ಚರಿಕೆ')}</h4>
                    <p className="text-[10px] opacity-80">{t('Send these symptoms to your clinic immediately', 'ಈ ಲಕ್ಷಣಗಳನ್ನು ತಕ್ಷಣ ನಿಮ್ಮ ಕ್ಲಿನಿಕ್‌ಗೆ ಕಳುಹಿಸಿ')}</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    alert("Emergency Email Sent to your Doctor! \nIncluded: " + Array.from(checkedSigns).join(', '));
                  }}
                  className="w-full py-4 bg-white text-red-600 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-transform"
                >
                  {t('Send Alert Now', 'ಈಗಲೇ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ')}
                </button>
              </motion.div>
            )}

            {/* AI Help Section */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => onAskAi("I'm experiencing some symptoms, can you help me check if they are normal or dangerous?")}
              className="w-full p-6 bg-brand-blue-dark text-white rounded-[32px] flex items-center gap-4 shadow-xl shadow-brand-blue-dark/20"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-brand-peach">
                <Sparkles size={24} />
              </div>
              <div className="text-left">
                <h4 className="font-black text-sm uppercase tracking-widest text-brand-peach mb-0.5">{t('Symptom Check AI', 'ಲಕ್ಷಣಗಳ ತಪಾಸಣೆ')}</h4>
                <p className="text-[10px] font-medium opacity-80">{t('Ask Ammy about your symptoms', 'ನಿಮ್ಮ ಲಕ್ಷಣಗಳ ಬಗ್ಗೆ ಅಮ್ಮಿ ಅವರನ್ನು ಕೇಳಿ')}</p>
              </div>
            </motion.button>
          </div>
        </div>
        
        <div className="h-32" />
      </div>

      <AnimatePresence>
        {hasSigns && (
          <motion.div 
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            exit={{ y: 200 }}
            className="fixed bottom-0 left-0 right-0 p-8 bg-white/90 backdrop-blur-2xl border-t border-red-100 flex flex-col gap-3 shadow-[0_-20px_50px_rgba(239,68,68,0.15)] z-[60]"
          >
            <div className="flex flex-col items-center mb-2">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mb-4" />
              <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] font-mono leading-none">High Alert Status</p>
            </div>
            
            <button 
              className="w-full h-16 bg-red-500 text-white rounded-3xl font-black flex items-center justify-center gap-4 shadow-xl shadow-red-500/30 active:scale-95 transition-transform text-sm uppercase tracking-widest"
              onClick={() => window.open('tel:108')}
            >
              <Phone size={24} fill="white" />
              {t('EMERGENCY SOS', 'ತುರ್ತು ಸಹಾಯ')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
