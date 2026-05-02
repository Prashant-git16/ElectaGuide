import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Vote } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center hero-gradient">
      <div className="text-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-24 h-24 rounded-3xl bg-white/10 flex items-center justify-center mx-auto mb-8"
        >
          <Vote size={48} className="text-gold-400" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display text-8xl font-bold text-white mb-4"
        >
          4<span className="text-gold-400">0</span>4
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-xl text-gray-300 mb-8"
        >
          This page didn't make it to the ballot.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4 justify-center"
        >
          <Link to="/" className="btn-primary btn-lg gap-2">
            <Home size={18} /> Go Home
          </Link>
          <Link to="/elections" className="btn btn-lg border-2 border-white/20 text-white hover:bg-white/10">
            Browse Elections
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
