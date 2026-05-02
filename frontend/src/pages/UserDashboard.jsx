import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  Bookmark, MessageSquare, CheckSquare, Calendar, 
  ArrowRight, ExternalLink, Download, MessageCircle, MapPin, Search
} from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';

import { userService } from '@services/api';
import useAuthStore from '@store/authStore';
import { PageHeader } from '@components/ui/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/Card';
import { Skeleton } from '@components/ui/Skeleton';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { CountdownTimer } from '@components/ui/CountdownTimer';
import { Tooltip } from '@components/ui/Tooltip';
import { EmptyState } from '@components/ui/EmptyState';

// ── Animations ─────────────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

export default function UserDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => userService.getDashboard(),
    select: (res) => res.data.data
  });

  const updateChecklistMutation = useMutation({
    mutationFn: (data) => userService.updateChecklist(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const handleChecklistToggle = (stepId, isCurrentlyCompleted) => {
    // If completing the step, trigger confetti
    if (!isCurrentlyCompleted) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#C9A84C', '#0A2342', '#2D6A4F']
      });
    }
    
    const stepsToUpdate = data?.checklist?.steps.map(s => 
      s.stepId === stepId ? { stepId, completed: !isCurrentlyCompleted } : { stepId, completed: s.completed }
    ) || [];

    updateChecklistMutation.mutate({ steps: stepsToUpdate });
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-20 w-3/4 max-w-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-[400px] lg:col-span-2" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <EmptyState
        icon={Search}
        title="Unable to load dashboard"
        description="There was an error loading your dashboard data. Please try again later."
        action={<Button onClick={() => window.location.reload()}>Retry</Button>}
      />
    );
  }

  const { stats, upcomingElections, recentSessions, checklist } = data;
  const completedChecklistSteps = checklist?.steps?.filter(s => s.completed)?.length || 0;
  const totalChecklistSteps = checklist?.steps?.length || 7;

  // Mock data for learning progress radial chart
  const learningData = [
    { name: 'Progress', value: stats.sessionsCount > 10 ? 100 : (stats.sessionsCount * 10), fill: '#C9A84C' }
  ];

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="visible"
      className="space-y-8"
    >
      <PageHeader 
        title={`Welcome back, ${user?.name?.split(' ')[0]} 👋`}
        description="Here is your civic education dashboard. Track your voting readiness, explore upcoming elections, and learn with AI."
        action={
          <Button onClick={() => navigate('/chat')} className="shadow-gold hidden md:flex">
            <MessageCircle size={18} className="mr-2" /> New Chat
          </Button>
        }
      />

      {/* ── Stat Cards Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div variants={itemVariants} className="card-hover p-6 border-l-4 border-l-gold-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-50 dark:bg-gold-900/20 flex items-center justify-center text-gold-600 dark:text-gold-400">
              <Bookmark size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Saved Elections</p>
              <h4 className="heading-md mt-1">{stats.savedElectionsCount}</h4>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="card-hover p-6 border-l-4 border-l-navy-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-navy-50 dark:bg-navy-900/20 flex items-center justify-center text-navy-600 dark:text-navy-400">
              <MessageSquare size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Chat Sessions</p>
              <h4 className="heading-md mt-1">{stats.sessionsCount}</h4>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="card-hover p-6 border-l-4 border-l-sage-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sage-50 dark:bg-sage-900/20 flex items-center justify-center text-sage-600 dark:text-sage-400">
              <CheckSquare size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Readiness</p>
              <h4 className="heading-md mt-1">{completedChecklistSteps} <span className="text-sm text-gray-400">/ {totalChecklistSteps}</span></h4>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="card-hover p-6 border-l-4 border-l-ember-500">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">
              <Calendar size={16} /> Next Election
            </div>
            {upcomingElections?.length > 0 ? (
              <CountdownTimer targetDate={upcomingElections[0].date} />
            ) : (
              <span className="text-sm text-gray-400 italic mt-2">No upcoming elections tracked</span>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ── Main Column (2/3 width on desktop) ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Upcoming Elections Widget */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Upcoming in {user?.preferences?.country || 'Your Region'}</CardTitle>
                <Link to="/elections" className="text-sm font-medium text-gold-600 hover:text-gold-700 flex items-center gap-1">
                  View All <ArrowRight size={14} />
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                {upcomingElections?.length > 0 ? (
                  <div className="divide-y divide-parchment-300 dark:divide-midnight-200/20">
                    {upcomingElections.map(election => (
                      <div key={election._id} className="p-4 sm:p-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-parchment-200 dark:bg-midnight-200/30 flex items-center justify-center text-xl shadow-inner">
                            {election.country === 'United States' ? '🇺🇸' : 
                             election.country === 'India' ? '🇮🇳' : 
                             election.country === 'United Kingdom' ? '🇬🇧' : '🗳️'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={election.electionType === 'General' ? 'navy' : 'gold'}>{election.electionType}</Badge>
                              <span className="text-xs font-semibold text-ember-600 dark:text-ember-400">
                                {new Date(election.date).toLocaleDateString()}
                              </span>
                            </div>
                            <h4 className="font-semibold text-navy-500 dark:text-white leading-tight">{election.title}</h4>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => navigate(`/elections/${election._id}`)}>
                          Details
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    <p>No upcoming elections found for your region.</p>
                    <Button variant="ghost" className="mt-2" onClick={() => navigate('/elections')}>Browse Global Elections</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Voting Checklist Widget */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>My Voting Checklist</CardTitle>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {completedChecklistSteps === totalChecklistSteps ? 'You are fully prepared!' : `${totalChecklistSteps - completedChecklistSteps} steps remaining`}
                  </p>
                </div>
                <Link to="/guide" className="btn-icon bg-navy-50 text-navy-600 hover:bg-navy-100 dark:bg-navy-900/30 dark:text-navy-300">
                  <ExternalLink size={18} />
                </Link>
              </CardHeader>
              <CardContent>
                {/* Progress Bar */}
                <div className="mb-6 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gold-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedChecklistSteps / totalChecklistSteps) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>

                {checklist?.steps?.length > 0 ? (
                  <div className="space-y-3">
                    {checklist.steps.slice(0, 4).map((step, idx) => (
                      <label 
                        key={step.stepId || idx}
                        className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          step.completed 
                            ? 'border-sage-200 bg-sage-50/50 dark:border-sage-900/30 dark:bg-sage-900/10' 
                            : 'border-parchment-300 dark:border-midnight-200/20 hover:border-gold-300 dark:hover:border-gold-700/50'
                        }`}
                      >
                        <div className="pt-1">
                          <input 
                            type="checkbox" 
                            className="w-5 h-5 rounded border-gray-300 text-gold-500 focus:ring-gold-500 bg-white"
                            checked={step.completed}
                            onChange={() => handleChecklistToggle(step.stepId, step.completed)}
                            disabled={updateChecklistMutation.isPending}
                          />
                        </div>
                        <div className="flex-1">
                          <p className={`font-semibold ${step.completed ? 'text-gray-500 line-through' : 'text-navy-500 dark:text-white'}`}>
                            {step.title || `Step ${idx + 1}`}
                          </p>
                          {step.description && !step.completed && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{step.description}</p>
                          )}
                        </div>
                      </label>
                    ))}
                    {checklist.steps.length > 4 && (
                      <div className="text-center pt-2">
                        <Link to="/guide" className="text-sm font-medium text-gold-600 hover:text-gold-700">View all {checklist.steps.length} steps</Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-gray-500 mb-4">You haven't generated a checklist yet.</p>
                    <Button onClick={() => navigate('/guide')}>Create Checklist</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

        </div>

        {/* ── Right Column (1/3 width on desktop) ── */}
        <div className="space-y-8">
          
          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-auto py-3 flex-col gap-2" onClick={() => navigate('/chat')}>
                  <MessageCircle size={20} className="text-navy-500 dark:text-gold-400" />
                  <span className="text-xs">Ask AI</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-2" onClick={() => navigate('/map')}>
                  <MapPin size={20} className="text-sage-500" />
                  <span className="text-xs">Find Poll</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-2" onClick={() => navigate('/elections')}>
                  <Calendar size={20} className="text-ember-500" />
                  <span className="text-xs">Elections</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-2" onClick={() => navigate('/guide')}>
                  <Download size={20} className="text-gold-500" />
                  <span className="text-xs">Guide</span>
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Learning Progress (Recharts) */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle>Civic Learning</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart 
                      cx="50%" cy="50%" 
                      innerRadius="70%" outerRadius="100%" 
                      barSize={12} 
                      data={learningData}
                      startAngle={90} endAngle={-270}
                    >
                      <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                      <RadialBar 
                        minAngle={15} 
                        background={{ fill: 'var(--color-parchment-200)', opacity: 0.2 }} 
                        clockWise 
                        dataKey="value" 
                        cornerRadius={10}
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  {/* Overlay text in center of chart */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-14">
                    <span className="text-3xl font-display font-bold text-navy-500 dark:text-white">
                      {learningData[0].value}%
                    </span>
                    <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold mt-1">Activity</span>
                  </div>
                </div>
                
                {/* Topic tags from search history */}
                {user?.searchHistory?.length > 0 && (
                  <div className="w-full mt-6 border-t border-parchment-300 dark:border-midnight-200/20 pt-4">
                    <p className="text-xs text-gray-500 font-semibold mb-3 uppercase tracking-wider">Recent Topics</p>
                    <div className="flex flex-wrap gap-2">
                      {[...new Set(user.searchHistory.map(h => h.query))].slice(0, 5).map(topic => (
                        <span key={topic} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded text-xs">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Chat Sessions */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="flex flex-row justify-between items-center pb-2">
                <CardTitle>Recent Chats</CardTitle>
                <Link to="/chat" className="text-navy-500 hover:text-gold-500 transition-colors">
                  <ArrowRight size={16} />
                </Link>
              </CardHeader>
              <CardContent className="pt-2">
                {recentSessions?.length > 0 ? (
                  <div className="space-y-4">
                    {recentSessions.map(session => (
                      <Link 
                        key={session.sessionId} 
                        to={`/chat/${session.sessionId}`}
                        className="block group"
                      >
                        <h5 className="text-sm font-semibold text-navy-500 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-1">
                          {session.title || 'New Conversation'}
                        </h5>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(session.updatedAt).toLocaleDateString()} · {session.messageCount} msgs
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No recent conversations.</p>
                )}
              </CardContent>
            </Card>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
}
