import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ChevronLeft, CheckCircle2, AlertCircle, XCircle, Info, Utensils, Pill } from 'lucide-react';

interface FoodItem {
  id: string;
  name: string;
  kannadaName: string;
  category: 'food' | 'meds';
  status: 'safe' | 'caution' | 'avoid';
  reason: string;
}

const SAFETY_DATA: FoodItem[] = [
  { id: '1', name: 'Pasteurized Milk', kannadaName: 'ಪ್ಯಾಶ್ಚರೈಸ್ಡ್ ಹಾಲು', category: 'food', status: 'safe', reason: 'Safe and excellent source of calcium.' },
  { id: '2', name: 'Raw Sushi', kannadaName: 'ಹಸಿ ಸುಶಿ', category: 'food', status: 'avoid', reason: 'Risk of parasites and Listeria.' },
  { id: '3', name: 'Coffee', kannadaName: 'ಕಾಫಿ', category: 'food', status: 'caution', reason: 'Limit to 200mg/day (approx. 1 cup).' },
  { id: '4', name: 'Papaya (Unripe)', kannadaName: 'ಪಪ್ಪಾಯಿ (ಕಾಯಿ)', category: 'food', status: 'avoid', reason: 'Contains latex which may trigger contractions.' },
  { id: '5', name: 'Paracetamol', kannadaName: 'ಪ್ಯಾರಸಿಟಮಾಲ್', category: 'meds', status: 'safe', reason: 'Generally considered safe, but follow dosage.' },
  { id: '6', name: 'Ibuprofen', kannadaName: 'ಐಬುಪ್ರೊಫೇನ್', category: 'meds', status: 'avoid', reason: 'Avoid especially in 3rd trimester unless prescribed.' },
];

export const FoodSafetyGuide = ({ onBack }: { onBack: () => void }) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'food' | 'meds'>('food');

  const filtered = SAFETY_DATA.filter(item => 
    item.category === activeTab && 
    (item.name.toLowerCase().includes(query.toLowerCase()) || 
     item.kannadaName.includes(query))
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'safe': return <CheckCircle2 className="text-green-500" size={20} />;
      case 'caution': return <AlertCircle className="text-amber-500" size={20} />;
      case 'avoid': return <XCircle className="text-red-500" size={20} />;
      default: return <Info className="text-gray-400" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe': return 'bg-green-50 text-green-700 border-green-100';
      case 'caution': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'avoid': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white min-h-screen pb-24"
    >
      <div className="pt-12 pb-6 px-6 bg-white sticky top-0 z-10 border-b border-gray-50">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Safety Guide</h2>
          <div className="w-10" />
        </div>

        <div className="flex gap-2 mb-6">
          <button 
            onClick={() => setActiveTab('food')}
            className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
              activeTab === 'food' ? 'bg-brand-pink text-white border-brand-pink' : 'bg-white text-gray-400 border-gray-100'
            }`}
          >
            <Utensils size={14} className="inline mr-2" />
            Foods
          </button>
          <button 
            onClick={() => setActiveTab('meds')}
            className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
              activeTab === 'meds' ? 'bg-brand-pink text-white border-brand-pink' : 'bg-white text-gray-400 border-gray-100'
            }`}
          >
            <Pill size={14} className="inline mr-2" />
            Medications
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-6 text-xs focus:ring-2 focus:ring-brand-pink/10 transition-all font-medium"
          />
        </div>
      </div>

      <div className="p-6 space-y-4">
        {filtered.map(item => (
          <motion.div 
            key={item.id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`p-4 rounded-2xl border ${getStatusColor(item.status)}`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                <p className="text-[10px] text-gray-500 font-medium">{item.kannadaName}</p>
              </div>
              {getStatusIcon(item.status)}
            </div>
            <div className="flex items-center gap-2 mt-3 text-[10px] font-medium leading-relaxed">
              <span className="font-black uppercase tracking-wider text-[8px] px-2 py-0.5 rounded bg-white/50 border border-white/80">Why:</span>
              {item.reason}
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-20">
            <Search className="mx-auto text-gray-200 mb-4" size={48} />
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">No results found</p>
            <p className="text-gray-300 text-[10px] mt-2 italic px-10">Try searching for common items like coffee, milk, or papaya.</p>
          </div>
        )}
      </div>

      {/* Advisory Note */}
      <div className="mx-6 p-4 rounded-2xl bg-brand-pink/5 border border-brand-pink/10">
        <div className="flex items-center gap-3 mb-2">
          <AlertCircle size={16} className="text-brand-pink" />
          <span className="text-[9px] font-black uppercase tracking-widest text-brand-pink">Medical Note</span>
        </div>
        <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
          Always consult your OB-GYN before making significant changes to your diet or taking new medications.
        </p>
      </div>
    </motion.div>
  );
};
