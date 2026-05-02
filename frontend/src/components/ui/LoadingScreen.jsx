import React from 'react';
import { motion } from 'framer-motion';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] bg-midnight-500 flex flex-col items-center justify-center overflow-hidden">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center">
        {/* Animated Ballot Box SVG */}
        <div className="relative w-24 h-24 mb-8">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xl">
            {/* Box Body */}
            <motion.path
              d="M20 40 L80 40 L80 90 L20 90 Z"
              stroke="#C9A84C"
              strokeWidth="4"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
            {/* Box Lid */}
            <motion.path
              d="M15 30 L85 30 L85 40 L15 40 Z"
              stroke="#C9A84C"
              strokeWidth="4"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1, ease: "easeInOut", delay: 0.5 }}
            />
            {/* Slot */}
            <motion.path
              d="M40 35 L60 35"
              stroke="#F8F6F1"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeInOut", delay: 1 }}
            />
            {/* Ballot Paper dropping in */}
            <motion.path
              d="M50 10 L50 30"
              stroke="#F8F6F1"
              strokeWidth="20"
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ 
                duration: 0.8, 
                ease: "easeIn", 
                delay: 1.5,
                repeat: Infinity,
                repeatDelay: 2
              }}
            />
          </svg>
        </div>

        {/* Text */}
        <div className="flex overflow-hidden mb-3">
          {"ElectaGuide".split('').map((letter, index) => (
            <motion.span
              key={index}
              className="text-3xl font-display font-bold text-white tracking-wide"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 + 0.5 }}
            >
              {letter}
            </motion.span>
          ))}
        </div>

        <motion.p 
          className="text-gold-400/80 font-medium tracking-widest text-xs uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
        >
          Loading civic intelligence...
        </motion.p>

        {/* Progress Bar */}
        <motion.div 
          className="w-48 h-1 bg-midnight-400 mt-8 rounded-full overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          <motion.div 
            className="h-full bg-gold-500 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2, ease: "easeInOut", delay: 1.5 }}
          />
        </motion.div>
      </div>
    </div>
  );
}
