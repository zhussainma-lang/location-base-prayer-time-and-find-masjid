import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface PrayerCardProps {
  name: string;
  time: string;
  icon: LucideIcon;
  isNext: boolean;
  isCurrent: boolean;
  isPassed: boolean;
}

export const PrayerCard: React.FC<PrayerCardProps> = ({ name, time, icon: Icon, isNext, isCurrent, isPassed }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`relative p-6 rounded-3xl transition-all duration-500 ${
        isNext 
          ? 'bg-brand-olive text-white shadow-2xl scale-105 z-10' 
          : isCurrent
          ? 'bg-white border-2 border-brand-olive/30 shadow-lg text-brand-ink'
          : 'glass text-brand-ink opacity-80'
      } ${isPassed ? 'opacity-40 grayscale' : ''}`}
    >
      {isNext && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-brand-olive px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">
          Next
        </div>
      )}

      {isCurrent && !isNext && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-olive text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">
          Current
        </div>
      )}
      
      <div className="flex flex-col items-center gap-4">
        <Icon size={32} strokeWidth={1.5} className={isNext ? 'text-white' : 'text-brand-olive'} />
        <div className="text-center">
          <h3 className="text-sm uppercase tracking-[0.2em] font-medium opacity-70 mb-1">{name}</h3>
          <p className="text-3xl font-serif font-semibold">{time}</p>
        </div>
      </div>
    </motion.div>
  );
};
