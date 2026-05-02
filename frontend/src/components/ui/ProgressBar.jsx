import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function ProgressBar({ progress = 0, className }) {
  const safeProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className={cn("w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden", className)}>
      <motion.div 
        className="bg-gold-500 h-2.5 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${safeProgress}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </div>
  );
}
