import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@components/ui/Button';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-parchment-50 dark:bg-midnight-500 flex items-center justify-center p-6 overflow-hidden relative">
      
      {/* Animated Floating Papers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="absolute w-16 h-24 bg-white dark:bg-midnight-400 border border-gray-200 dark:border-gray-700 shadow-sm opacity-20 rounded"
            initial={{ 
              x: `${Math.random() * 100}vw`, 
              y: '100vh',
              rotate: Math.random() * 360 
            }}
            animate={{ 
              y: '-20vh',
              rotate: Math.random() * 360 
            }}
            transition={{ 
              duration: 10 + Math.random() * 10, 
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 5
            }}
          >
            <div className="w-1/2 h-1 bg-gray-200 dark:bg-gray-600 mt-4 mx-auto rounded-full" />
            <div className="w-3/4 h-1 bg-gray-200 dark:bg-gray-600 mt-2 mx-auto rounded-full" />
            <div className="w-1/2 h-1 bg-gray-200 dark:bg-gray-600 mt-2 mx-auto rounded-full" />
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 max-w-md w-full text-center"
      >
        <h1 className="text-9xl font-display font-bold text-navy-500 dark:text-white drop-shadow-sm mb-4">
          4<span className="text-gold-500">0</span>4
        </h1>
        
        <div className="bg-white/80 dark:bg-midnight-400/80 backdrop-blur-md rounded-3xl p-8 shadow-xl border border-white/20 dark:border-white/5">
          <h2 className="text-2xl font-bold text-navy-500 dark:text-white mb-3">
            Looks like this ballot was lost
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            The page you're looking for has moved, been deleted, or possibly never existed. Let's get you back on the right track.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              variant="outline" 
              className="w-full sm:w-auto"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={18} className="mr-2" /> Go Back
            </Button>
            <Button 
              variant="primary" 
              className="w-full sm:w-auto shadow-gold"
              onClick={() => navigate('/dashboard')}
            >
              <Home size={18} className="mr-2" /> Return Home
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
