/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Circle, Info } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { format } from 'date-fns';

const LOCAL_FOODS = [
  { id: 'f1', name: 'Ragi (Finger Millet)', category: 'Grain', nutrients: 'Calcium & Iron' },
  { id: 'f2', name: 'Leafy Greens (Palak/Methi)', category: 'Vegetable', nutrients: 'Folic Acid' },
  { id: 'f3', name: 'Pulses & Lentils (Dal)', category: 'Protein', nutrients: 'Protein & Fiber' },
  { id: 'f4', name: 'Amla (Gooseberry)', category: 'Fruit', nutrients: 'Vitamin C' },
  { id: 'f5', name: 'Milk & Curd', category: 'Dairy', nutrients: 'Calcium & Probiotics' },
  { id: 'f6', name: 'Jaggery', category: 'Sweetener', nutrients: 'Iron' },
  { id: 'f7', name: 'Nuts (Almonds/Walnuts)', category: 'Healthy Fats', nutrients: 'Omega-3' }
];

export const NutritionPlate = ({ onBack }: { onBack: () => void }) => {
  const { nutritionLogs, updateNutrition } = usePregnancy();
  const today = format(new Date(), 'yyyy-MM-dd');
  
  const todaysLog = useMemo(() => {
    return nutritionLogs.find(l => l.date === today)?.eatenItems || [];
  }, [nutritionLogs, today]);

  const toggleItem = (id: string) => {
    const isEaten = todaysLog.includes(id);
    updateNutrition(today, id, !isEaten);
  };

  const progress = Math.round((todaysLog.length / LOCAL_FOODS.length) * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="fixed inset-0 bg-brand-bg z-[60] flex flex-col p-6 pt-12 overflow-y-auto"
    >
      <div className="flex items-center gap-4 mb-8">
        <button id="nutrition-back" onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-brand-pink transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-serif text-2xl">Nutrition Plate</h2>
      </div>

      <div className="soft-card bg-brand-green/10 border-brand-green/20 mb-8 p-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-[10px] font-bold text-brand-green uppercase tracking-widest block mb-1">Today's Progress</span>
            <span className="text-2xl font-bold text-gray-700">{todaysLog.length} / {LOCAL_FOODS.length} Items</span>
          </div>
          <span className="text-brand-green font-bold text-xl">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-white rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-brand-green"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">Local Superfoods</h3>
        {LOCAL_FOODS.map((food) => (
          <button 
            id={`food-${food.id}`}
            key={food.id}
            onClick={() => toggleItem(food.id)}
            className={`w-full soft-card !p-4 flex items-center gap-4 transition-all ${
              todaysLog.includes(food.id) ? 'bg-white shadow-md' : 'bg-white/40 border-dashed border-white/60'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              todaysLog.includes(food.id) ? 'bg-brand-green/20 text-brand-green' : 'bg-gray-100 text-gray-300'
            }`}>
              {todaysLog.includes(food.id) ? <CheckCircle2 size={24} /> : <Circle size={24} />}
            </div>
            <div className="flex-1 text-left">
              <span className={`font-bold block ${todaysLog.includes(food.id) ? 'text-gray-700' : 'text-gray-400'}`}>
                {food.name}
              </span>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">{food.nutrients}</span>
            </div>
            <Info size={16} className="text-gray-300" />
          </button>
        ))}
      </div>

      <div className="mt-12 p-6 bg-brand-peach/5 rounded-[24px] border border-brand-peach/10">
        <h4 className="font-serif text-lg mb-2 text-brand-peach">Pro Tip</h4>
        <p className="text-xs text-brand-peach/70 leading-relaxed italic">
          "Eating a variety of local foods ensures you get a balanced mix of micronutrients essential for your baby's brain and bone development."
        </p>
      </div>
    </motion.div>
  );
};
