/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Weight, TrendingUp, Plus, Scale } from 'lucide-react';
import { usePregnancy } from '../context/PregnancyContext';
import { EmptyState } from './EmptyState';
import { format, parseISO } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const WeightTracker = ({ onBack }: { onBack: () => void }) => {
  const { user, weightEntries, addWeight, updateUser } = usePregnancy();
  const [newWeight, setNewWeight] = useState('');
  const [showInput, setShowInput] = useState(false);

  const units = user?.settings?.units || 'metric';
  const unitLabel = units === 'metric' ? 'kg' : 'lb';

  const convertValue = (val: number, toUnit: 'metric' | 'imperial') => {
    if (toUnit === 'metric') return val; // Assume stored as metric
    return parseFloat((val * 2.20462).toFixed(1));
  };

  const chartData = useMemo(() => {
    return [...weightEntries].reverse().map(entry => ({
      date: format(parseISO(entry.date), 'MM/dd'),
      weight: convertValue(entry.weight, units)
    }));
  }, [weightEntries, units]);

  const totalGain = useMemo(() => {
    if (!user?.startWeight || weightEntries.length === 0) return 0;
    const latest = weightEntries[0].weight;
    const gainKg = latest - user.startWeight;
    if (units === 'metric') return parseFloat(gainKg.toFixed(1));
    return parseFloat((gainKg * 2.20462).toFixed(1));
  }, [user?.startWeight, weightEntries, units]);

  const handleAddWeight = () => {
    let val = parseFloat(newWeight);
    if (!isNaN(val)) {
      // If imperial, convert back to metric for storage
      if (units === 'imperial') {
        val = parseFloat((val / 2.20462).toFixed(2));
      }
      
      if (!user?.startWeight) {
        updateUser({ startWeight: val });
      }
      addWeight(val);
      setNewWeight('');
      setShowInput(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 bg-brand-bg z-[60] flex flex-col p-6 pt-12 overflow-y-auto"
    >
      <div className="flex items-center gap-4 mb-8">
        <button id="weight-back" onClick={onBack} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-brand-peach transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-serif text-2xl">Weight Tracker</h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="soft-card bg-brand-peach/10 border border-brand-peach/20 flex flex-col items-center text-center py-6">
          <Weight className="text-brand-peach mb-2" size={24} />
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Starting</span>
          <span className="text-xl font-bold text-gray-700">{user?.startWeight ? convertValue(user.startWeight, units) : '--'} {unitLabel}</span>
        </div>
        <div className="soft-card bg-brand-green/10 border border-brand-green/20 flex flex-col items-center text-center py-6">
          <TrendingUp className="text-brand-green mb-2" size={24} />
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Gain</span>
          <span className="text-xl font-bold text-gray-700">+{totalGain} {unitLabel}</span>
        </div>
      </div>

      {/* Chart Section */}
      <div className="soft-card mb-8">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Weight Journey</h3>
        {weightEntries.length >= 2 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  hide
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#FFE0B2" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#FFE0B2', strokeWidth: 0 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
            <p className="text-sm text-gray-400 italic px-6">Input at least two weight logs to see your trend chart.</p>
          </div>
        )}
      </div>

      {/* Input / History Section */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Logs</h4>
          <button 
            id="btn-add-weight"
            onClick={() => setShowInput(true)}
            className="w-10 h-10 bg-brand-peach rounded-full flex items-center justify-center text-white shadow-lg shadow-brand-peach/20 active:scale-90 transition-transform"
          >
            <Plus size={24} />
          </button>
        </div>

        <div className="space-y-3">
          {weightEntries.length === 0 ? (
            <div className="py-8">
              <EmptyState 
                icon={Scale}
                title="Watch your growth"
                description="Track your weight gain throughout your pregnancy. We'll help you see the trends."
                action={{
                  label: "Log First Weight",
                  onClick: () => setShowInput(true)
                }}
              />
            </div>
          ) : (
            weightEntries.map((entry) => (
              <div key={entry.id} className="soft-card !p-4 flex justify-between items-center bg-white">
                <div>
                  <span className="text-sm font-medium text-gray-700">{format(parseISO(entry.date), 'MMMM d, yyyy')}</span>
                </div>
                <span className="text-lg font-bold text-brand-peach">{convertValue(entry.weight, units)} {unitLabel}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal for weight input */}
      {showInput && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl"
          >
            <h3 className="font-serif text-2xl mb-2 text-center">Log Weight</h3>
            <p className="text-center text-gray-500 text-sm mb-8">Enter your weight in {units === 'metric' ? 'kilograms' : 'pounds'}</p>
            
            <input 
              id="new-weight-input"
              type="number" 
              step="0.1"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              autoFocus
              className="w-full bg-gray-50 border border-gray-100 rounded-3xl px-8 py-5 text-center text-3xl font-bold text-gray-800 mb-8 focus:outline-none focus:ring-4 focus:ring-brand-peach/20"
              placeholder="0.0"
            />

            <div className="flex gap-4">
              <button 
                id="cancel-weight"
                onClick={() => setShowInput(false)}
                className="flex-1 py-4 text-gray-400 font-bold uppercase tracking-widest text-xs"
              >
                Cancel
              </button>
              <button 
                id="save-weight"
                onClick={handleAddWeight}
                className="flex-[2] bg-brand-peach text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-peach/30 active:scale-95 transition-all text-sm uppercase"
              >
                Save
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
