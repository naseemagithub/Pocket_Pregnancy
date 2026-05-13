/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState = ({ icon: Icon, title, description, action }: EmptyStateProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="w-20 h-20 rounded-[28px] bg-brand-pink/10 flex items-center justify-center text-brand-pink mb-6 shadow-sm">
        <Icon size={32} />
      </div>
      <h3 className="font-serif text-xl text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-400 font-medium leading-relaxed max-w-[240px] mb-8">
        {description}
      </p>
      {action && (
        <button 
          onClick={action.onClick}
          className="bg-brand-pink text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-brand-pink/20 active:scale-95 transition-all text-sm"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
};
