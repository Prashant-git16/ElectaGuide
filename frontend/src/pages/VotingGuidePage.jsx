import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, Download, Printer, Settings, 
  ChevronRight, AlertCircle, Sparkles, MapPin
} from 'lucide-react';

import { userService } from '@services/api';
import { PageHeader } from '@components/ui/PageHeader';
import { Card, CardContent } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { ProgressBar } from '@components/ui/ProgressBar';
import { Skeleton } from '@components/ui/Skeleton';

export default function VotingGuidePage() {
  const queryClient = useQueryClient();
  const [isPrintMode, setIsPrintMode] = useState(false);

  const { data: checklistData, isLoading, isError, refetch } = useQuery({
    queryKey: ['checklist'],
    queryFn: () => userService.getChecklist(),
    select: (res) => res.data.data.checklist
  });

  const updateMutation = useMutation({
    mutationFn: (data) => userService.updateChecklist(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const handleToggle = (stepId, isCompleted) => {
    if (!isCompleted) {
      // Fire confetti if completing the step
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#C9A84C', '#0A2342', '#2D6A4F']
      });
    }

    const stepsToUpdate = checklistData?.steps.map(s => 
      s.stepId === stepId ? { stepId, completed: !isCompleted } : { stepId, completed: s.completed }
    ) || [];

    updateMutation.mutate({ steps: stepsToUpdate });
  };

  const handlePrint = () => {
    setIsPrintMode(true);
    setTimeout(() => {
      window.print();
      setIsPrintMode(false);
    }, 100);
  };

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto">
        <Skeleton className="h-20 w-1/2" />
        <Card><CardContent className="p-8 space-y-6">
          <Skeleton className="h-4 w-full" />
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </CardContent></Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-16 h-16 bg-ember-100 text-ember-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-navy-500 mb-2">Could not load your guide</h2>
        <p className="text-gray-500 mb-6">There was a problem generating your personalized voting checklist.</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  const steps = checklistData?.steps || [];
  const completedCount = steps.filter(s => s.completed).length;
  const totalCount = steps.length || 1;
  const progress = (completedCount / totalCount) * 100;
  const isAllDone = completedCount === totalCount && totalCount > 0;

  return (
    <div className={`max-w-4xl mx-auto space-y-8 ${isPrintMode ? 'print-mode' : ''}`}>
      
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-gold"><Sparkles size={12} className="mr-1" /> AI Generated</span>
            <span className="badge-navy flex items-center gap-1"><MapPin size={12}/> Your Region</span>
          </div>
          <h1 className="heading-lg text-navy-500 dark:text-white">Your Personalized Voting Guide</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-2xl">
            A step-by-step checklist tailored to your country's electoral rules. Complete each step to ensure you're ready for election day.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handlePrint} className="bg-white dark:bg-midnight-500">
            <Printer size={16} className="mr-2" /> Print
          </Button>
          <Button variant="primary" className="shadow-gold hidden sm:flex">
            <Settings size={16} className="mr-2" /> Preferences
          </Button>
        </div>
      </div>

      {/* ── Progress Section ── */}
      <Card className="bg-white dark:bg-midnight-500 border-none shadow-card print:shadow-none print:border print:border-gray-300">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-lg font-bold text-navy-500 dark:text-white">Readiness Tracker</h2>
              <p className="text-sm text-gray-500">
                {isAllDone ? "You're 100% ready to vote! 🎉" : `${completedCount} of ${totalCount} steps completed`}
              </p>
            </div>
            <div className="text-3xl font-display font-bold text-gold-500">
              {Math.round(progress)}%
            </div>
          </div>
          
          <ProgressBar progress={progress} className="h-3" />
          
          {isAllDone && !isPrintMode && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-sage-50 dark:bg-sage-900/20 rounded-xl border border-sage-200 dark:border-sage-900/30 flex gap-3"
            >
              <CheckCircle2 className="text-sage-500 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sage-800 dark:text-sage-300">Excellent work!</h4>
                <p className="text-sm text-sage-600 dark:text-sage-400 mt-1">You've completed all necessary preparations. Don't forget to bring any required ID to your polling station on election day.</p>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* ── Checklist ── */}
      <div className="space-y-4 print:space-y-6">
        {steps.map((step, index) => (
          <motion.div 
            key={step.stepId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-6 rounded-2xl border-2 transition-all ${
              step.completed 
                ? 'bg-gray-50 border-gray-200 dark:bg-midnight-500/30 dark:border-midnight-200/20 opacity-75' 
                : 'bg-white border-parchment-300 dark:bg-midnight-500 dark:border-midnight-200/50 shadow-sm hover:border-gold-300 dark:hover:border-gold-700/50'
            }`}
          >
            <div className="flex gap-4 sm:gap-6">
              
              {/* Checkbox (Hidden in print mode) */}
              <div className="pt-1 print:hidden">
                <button
                  onClick={() => handleToggle(step.stepId, step.completed)}
                  disabled={updateMutation.isPending}
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                    step.completed 
                      ? 'bg-sage-500 border-sage-500 text-white' 
                      : 'bg-transparent border-gray-300 dark:border-gray-600 hover:border-gold-500'
                  }`}
                  aria-label={`Mark step ${index + 1} as ${step.completed ? 'incomplete' : 'complete'}`}
                >
                  {step.completed && <CheckCircle2 size={18} />}
                </button>
              </div>

              {/* Print Checkbox */}
              <div className="hidden print:block pt-1">
                <div className="w-6 h-6 border-2 border-black rounded-sm" />
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2">
                  <span className="text-sm font-bold text-gold-500 uppercase tracking-wider">Step {index + 1}</span>
                  <h3 className={`text-lg font-bold ${step.completed ? 'text-gray-500 line-through' : 'text-navy-500 dark:text-white'}`}>
                    {step.title}
                  </h3>
                </div>
                
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                  {step.description}
                </p>

                {/* Resources / Links */}
                {!step.completed && step.resources && step.resources.length > 0 && (
                  <div className="bg-parchment-100 dark:bg-midnight-200/10 rounded-xl p-4 mt-4 border border-parchment-200 dark:border-midnight-200/20 print:hidden">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Helpful Resources</h4>
                    <ul className="space-y-2">
                      {step.resources.map((res, i) => (
                        <li key={i}>
                          <a href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm font-medium text-navy-500 dark:text-gold-400 hover:underline">
                            <ChevronRight size={14} className="mr-1" /> {res.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

    </div>
  );
}