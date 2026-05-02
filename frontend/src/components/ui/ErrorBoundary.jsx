import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-midnight-500 rounded-2xl shadow-xl border border-ember-200 dark:border-ember-900/30 p-8 max-w-md w-full text-center"
          >
            <div className="w-16 h-16 bg-ember-100 dark:bg-ember-900/20 text-ember-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-xl font-bold text-navy-500 dark:text-white mb-2">Something went wrong</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              We encountered an unexpected error while rendering this section. Our team has been notified.
            </p>
            <Button 
              variant="primary" 
              className="w-full bg-navy-500 hover:bg-navy-600 shadow-md"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
            >
              <RefreshCcw size={16} className="mr-2" /> Reload Page
            </Button>
          </motion.div>
        </div>
      );
    }

    return this.props.children; 
  }
}
