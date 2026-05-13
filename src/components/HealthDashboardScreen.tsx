import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Utensils, 
  Clock, 
  CheckCircle2, 
  Calendar,
  AlertCircle,
  Apple,
  Zap,
  Leaf,
  Sparkles
} from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { format, differenceInDays } from 'date-fns';

const NUTRITION_ITEMS = [
  { id: 'ragi', label: 'Ragi (Finger Millet)', labelKn: 'ರಾಗಿ', icon: Zap },
  { id: 'greens', label: 'Greens / Leafy Veg', labelKn: 'ಸೊಪ್ಪು / ಹಸಿರು ತರಕಾರಿ', icon: Leaf },
  { id: 'pulses', label: 'Pulses / Dal', labelKn: 'ಬೇಳೆಕಾಳುಗಳು', icon: Apple },
  { id: 'milk', label: 'Milk / Curd', labelKn: 'ಹಾಲು / ಮೊಸರು', icon: Utensils },
];

export const HealthDashboardScreen = ({ onBack, onAskAi }: { onBack: () => void, onAskAi: (query: string) => void }) => {
  const { user, pregnancyInfo } = usePregnancy();
  const lang = user?.settings?.language || 'en';
  const t = (en: string, kn: string) => lang === 'kn' ? kn : en;

  const [dietChecked, setDietChecked] = useState<Set<string>>(new Set());

  const toggleDiet = (id: string) => {
    const next = new Set(dietChecked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDietChecked(next);
  };

  // Mock next checkup logic with color coding
  const nextCheckupDate = new Date();
  nextCheckupDate.setDate(nextCheckupDate.getDate() + 1); // Set to 1 for 'Red' state demo
  const daysToNextCheckup = differenceInDays(nextCheckupDate, new Date());

  const getStatusClasses = (days: number) => {
    if (days <= 1) return { bg: 'bg-red-500', text: 'text-red-600', ring: 'ring-red-500/20' };
    if (days <= 3) return { bg: 'bg-amber-400', text: 'text-amber-600', ring: 'ring-amber-400/20' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-600', ring: 'ring-emerald-500/20' };
  };

  const status = getStatusClasses(daysToNextCheckup);

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="fixed inset-0 bg-brand-bg z-50 flex flex-col overflow-hidden"
    >
      <div className="pt-12 pb-6 px-6 flex items-center gap-4 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <button 
          onClick={onBack}
          className="w-10 h-10 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="font-serif text-xl text-gray-800">{t('Health Dashboard', 'ಆರೋಗ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್')}</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {/* Next Checkup Countdown - High Contrast Black on White */}
        <div className="soft-card bg-white mb-8 border border-gray-100 relative overflow-hidden shadow-sm ring-1 ring-gray-100">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Calendar size={120} className="text-gray-900" />
          </div>
          <div className={`absolute top-0 left-0 bottom-0 ${status.bg} w-1.5`} />
          
          <div className="relative z-10 pl-2">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className={status.text} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${status.text}`}>
                {t('Upcoming Appointment', 'ಮುಬಂದಿನ ಭೇಟಿ')}
              </span>
            </div>
            
            <div className="flex items-baseline gap-2 mb-6 text-gray-900">
              <span className="text-6xl font-serif italic font-black">{daysToNextCheckup}</span>
              <span className="text-xl font-bold opacity-40">{t('Days To Go', 'ಉಳಿದಿರುವ ದಿನಗಳು')}</span>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-black leading-relaxed text-gray-800">
                  {t(`Next checkup on ${format(nextCheckupDate, 'MMMM d')}`, `ಮುಂದಿನ ತಪಾಸಣೆ ${format(nextCheckupDate, 'MMMM d')} ರಂದು`)}
                </p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-black">
                  {t('Govt Hospital Hubli', 'ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ ಹುಬ್ಬಳ್ಳಿ')}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center text-white shadow-lg`}>
                <ChevronLeft className="rotate-180" size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* Nutrition Plate Section */}
        <div className="mb-8 p-1">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-black text-gray-800">{t('Nutrition Plate', 'ಪೌಷ್ಟಿಕಾಂಶದ ತಟ್ಟೆ')}</h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('Daily Checklist', 'ದೈನಂದಿನ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ')}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-emerald-500">
              <Utensils size={24} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {NUTRITION_ITEMS.map((item) => {
              const isChecked = dietChecked.has(item.id);
              return (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleDiet(item.id)}
                  className={`p-5 rounded-[32px] border-2 transition-all flex flex-col items-center gap-3 relative overflow-hidden ${
                    isChecked 
                      ? 'border-emerald-500 bg-emerald-50' 
                      : 'border-gray-50 bg-white'
                  }`}
                >
                  {isChecked && (
                    <div className="absolute top-3 right-3 text-emerald-600">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                  <item.icon size={28} className={isChecked ? 'text-emerald-600' : 'text-gray-300'} />
                  <span className={`text-[11px] font-bold text-center leading-tight ${isChecked ? 'text-emerald-900' : 'text-gray-500'}`}>
                    {t(item.label, item.labelKn)}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Growth Tracking Mini-Card */}
        <div className="soft-card border-brand-pink/10 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-brand-pink/10 rounded-xl text-brand-pink">
              <Calendar size={18} />
            </div>
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest">{t('Growth Milestones', 'ಬೆಳವಣಿಗೆಯ ಮೈಲಿಗಲ್ಲುಗಳು')}</h4>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-12 bg-emerald-200 rounded-full" />
              <div>
                <p className="text-sm font-bold text-gray-800">{t('Iron Folic Acid (IFA)', 'ಕಬಿನಾಂಶದ ಮಾತ್ರೆ')}</p>
                <p className="text-[10px] text-gray-500">{t('Take daily after dinner', 'ಪ್ರತಿದಿನ ರಾತ್ರಿ ಊಟದ ನಂತರ ತೆಗೆದುಕೊಳ್ಳಿ')}</p>
              </div>
              <div className="ml-auto w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
            </div>
          </div>
        </div>

        {/* AI Help Section */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => onAskAi("What are the best local foods for a pregnant woman in her current trimester?")}
          className="w-full p-6 bg-brand-blue-dark text-white rounded-[32px] flex items-center gap-4 shadow-xl shadow-brand-blue-dark/20"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-brand-peach">
            <Sparkles size={24} />
          </div>
          <div className="text-left">
            <h4 className="font-black text-sm uppercase tracking-widest text-brand-peach mb-0.5">{t('Ask Ammy AI', 'ಅಮ್ಮಿ ಐ ಕೇಳಿ')}</h4>
            <p className="text-[10px] font-medium opacity-80">{t('Questions about food or nutrition?', 'ಆಹಾರ ಅಥವಾ ಪೌಷ್ಟಿಕಾಂಶದ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?')}</p>
          </div>
        </motion.button>
        
        <div className="h-20" />
      </div>
    </motion.div>
  );
};
