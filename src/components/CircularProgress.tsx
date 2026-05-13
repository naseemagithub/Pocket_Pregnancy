/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface CircularProgressProps {
  percentage: number;
  week: number;
  daysRemaining: number;
  size?: number;
  strokeWidth?: number;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({ 
  percentage, 
  week, 
  daysRemaining, 
  size = 240, 
  strokeWidth = 10 
}) => {
  const radius = (size - strokeWidth - 40) / 2; // Increased padding for trimester labels
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  // Trimester positions (approximate based on weeks)
  // T1: 0-13 weeks, T2: 13-27 weeks, T3: 27-40 weeks
  const t1Start = 0;
  const t2Start = (13 / 40) * 360;
  const t3Start = (27 / 40) * 360;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Background Glow */}
      <div className="absolute inset-0 bg-brand-pink/5 rounded-full blur-3xl" />
      
      <svg width={size} height={size} className="transform -rotate-90 relative z-10 overflow-visible">
        {/* Outer subtle ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 15}
          stroke="#E5E7EB"
          strokeWidth="1"
          fill="transparent"
          strokeDasharray="4 4"
        />

        {/* Trimester Markers */}
        {[
          { angle: t1Start, label: 'T1' },
          { angle: t2Start, label: 'T2' },
          { angle: t3Start, label: 'T3' }
        ].map((marker, i) => {
          // Convert angle to coordinates
          const radians = (marker.angle * Math.PI) / 180;
          const x = size / 2 + (radius + 25) * Math.cos(radians);
          const y = size / 2 + (radius + 25) * Math.sin(radians);
          
          return (
            <g key={i}>
              <circle 
                cx={size / 2 + (radius) * Math.cos(radians)} 
                cy={size / 2 + (radius) * Math.sin(radians)} 
                r="3" 
                fill="#D1D5DB" 
              />
              <text 
                x={x} 
                y={y} 
                fill="#9CA3AF" 
                fontSize="10" 
                fontWeight="bold" 
                textAnchor="middle" 
                dominantBaseline="middle"
                transform={`rotate(90, ${x}, ${y})`}
              >
                {marker.label}
              </text>
            </g>
          );
        })}

        {/* Main background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F3F4F6"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        
        {/* Progress path */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#progressGradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          strokeLinecap="round"
        />

        {/* Small circle at the progress tip */}
        <motion.circle
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          cx={size / 2 + radius * Math.cos((percentage / 100) * 2 * Math.PI)}
          cy={size / 2 + radius * Math.sin((percentage / 100) * 2 * Math.PI)}
          r="6"
          fill="white"
          stroke="#FF9A9E"
          strokeWidth="2"
          className="shadow-lg"
        />

        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FAD0C4" />
            <stop offset="100%" stopColor="#FF9A9E" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Center Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-20">
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ delay: 0.5 }}
        >
          <span className="text-[10px] font-black text-brand-pink-dark uppercase tracking-[0.3em] mb-1">Week</span>
          <div className="relative">
            <span className="text-6xl font-serif italic text-gray-800">{week}</span>
            <span className="absolute -top-1 -right-4 text-xs font-serif text-gray-400">th</span>
          </div>
          <div className="mt-4 flex flex-col items-center">
            <div className="h-0.5 w-6 bg-brand-pink/20 mb-3" />
            <div className="px-5 py-2 bg-gradient-to-r from-brand-pink-dark to-brand-pink text-white rounded-full shadow-lg shadow-brand-pink/20">
              <span className="text-[10px] font-black uppercase tracking-widest">{daysRemaining} days to go</span>
            </div>
            <p className="mt-2 text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{percentage}% Complete</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
