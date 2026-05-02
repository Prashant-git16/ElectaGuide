import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { 
  ArrowLeft, Calendar as CalendarIcon, MapPin, ExternalLink, 
  Bookmark, Share2, Sparkles, ChevronDown, CheckCircle
} from 'lucide-react';
import { isPast, format } from 'date-fns';

import { electionService } from '@services/api';
import useAuthStore from '@store/authStore';
import { Skeleton } from '@components/ui/Skeleton';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { Card, CardContent } from '@components/ui/Card';
import { Tooltip } from '@components/ui/Tooltip';
import toast from 'react-hot-toast';

export default function ElectionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const [expandedPhase, setExpandedPhase] = useState(null);

  // Fetch Election
  const { data: election, isLoading, isError } = useQuery({
    queryKey: ['election', id],
    queryFn: () => electionService.getById(id),
    select: (res) => res.data.data.election,
    retry: 1
  });

  // Fetch AI Timeline & Summary
  const { data: timelineData, isLoading: timelineLoading } = useQuery({
    queryKey: ['election', id, 'timeline'],
    queryFn: () => electionService.getTimeline(id),
    select: (res) => res.data.data,
    enabled: !!election, // Only fetch after we have the election
    staleTime: 1000 * 60 * 60 // Cache for 1 hour to save API calls
  });

  const isSaved = user?.savedElections?.includes(id);

  const toggleSaveMutation = useMutation({
    mutationFn: () => isSaved ? electionService.unsave(id) : electionService.save(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success(isSaved ? 'Removed from saved elections' : 'Election saved to dashboard');
    }
  });

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-6 w-24 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-2xl w-full"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-[500px] bg-gray-200 dark:bg-gray-800 rounded-2xl"></div>
          <div className="h-[300px] bg-gray-200 dark:bg-gray-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (isError || !election) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-navy-500 mb-4">Election Not Found</h2>
        <Button onClick={() => navigate('/elections')}>Back to Elections</Button>
      </div>
    );
  }

  const past = isPast(new Date(election.date));
  const phases = election.phases || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      {/* ── Breadcrumb ── */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-sm font-medium text-gray-500 hover:text-navy-500 transition-colors"
      >
        <ArrowLeft size={16} className="mr-1" /> Back
      </button>

      {/* ── Hero Banner ── */}
      <div className="bg-white dark:bg-midnight-500 rounded-3xl p-8 md:p-12 shadow-card relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Badge variant="navy">{election.electionType}</Badge>
            <span className={`badge ${past ? 'bg-gray-100 text-gray-600' : 'badge-gold'}`}>
              {past ? 'Completed' : 'Upcoming'}
            </span>
            {election.country && (
              <span className="text-sm font-medium text-gray-500 flex items-center gap-1.5 ml-2">
                <MapPin size={14} /> {election.country} {election.state ? `• ${election.state}` : ''}
              </span>
            )}
          </div>

          <h1 className="heading-xl text-navy-500 dark:text-white mb-4 leading-tight">
            {election.title}
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed mb-8">
            {election.description}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 bg-parchment-200 dark:bg-midnight-200/20 px-4 py-2 rounded-xl text-navy-600 dark:text-white font-semibold">
              <CalendarIcon size={18} className="text-gold-500" />
              {format(new Date(election.date), 'MMMM do, yyyy')}
            </div>
            
            {isAuthenticated ? (
              <Button 
                variant={isSaved ? "outline" : "primary"}
                onClick={() => toggleSaveMutation.mutate()}
                isLoading={toggleSaveMutation.isPending}
                className="shadow-md"
              >
                <Bookmark size={16} className={isSaved ? "fill-gold-500 mr-2" : "mr-2"} />
                {isSaved ? 'Saved to Dashboard' : 'Save Election'}
              </Button>
            ) : (
              <Tooltip content="Sign in to save elections">
                <Button variant="outline" onClick={() => navigate('/login')}>
                  <Bookmark size={16} className="mr-2" /> Save
                </Button>
              </Tooltip>
            )}

            <Button variant="ghost" onClick={handleShare}>
              <Share2 size={16} className="mr-2" /> Share
            </Button>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Timeline) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Phase Timeline */}
          <div className="bg-white dark:bg-midnight-500 rounded-3xl p-8 shadow-card">
            <h3 className="heading-md mb-8 flex items-center gap-2">
              <CalendarIcon className="text-navy-500 dark:text-gold-400" />
              Election Timeline
            </h3>

            <div className="relative border-l-2 border-parchment-300 dark:border-midnight-200/30 ml-3 md:ml-6 space-y-8 pb-4">
              {phases.map((phase, i) => {
                const isPhasePast = isPast(new Date(phase.endDate));
                const isCurrent = !isPhasePast && isPast(new Date(phase.startDate));
                const isExpanded = expandedPhase === i;

                return (
                  <div key={i} className="relative pl-8">
                    {/* Timeline Node */}
                    <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full border-4 border-white dark:border-midnight-500 flex items-center justify-center transition-colors
                      ${isCurrent ? 'bg-gold-500 shadow-[0_0_0_4px_rgba(201,168,76,0.2)] animate-pulse-gold' : 
                        isPhasePast ? 'bg-sage-500' : 'bg-gray-300 dark:bg-gray-600'}`
                    }>
                      {isPhasePast && <CheckCircle size={10} className="text-white" />}
                    </div>

                    {/* Content */}
                    <div 
                      className={`cursor-pointer group transition-all ${isCurrent ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
                      onClick={() => setExpandedPhase(isExpanded ? null : i)}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-lg font-bold ${isCurrent ? 'text-navy-500 dark:text-gold-400' : 'text-gray-800 dark:text-gray-200'}`}>
                          {phase.name}
                        </h4>
                        <ChevronDown size={18} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                        {format(new Date(phase.startDate), 'MMM d')} - {format(new Date(phase.endDate), 'MMM d, yyyy')}
                      </p>
                      
                      <AnimatePresence>
                        {(isExpanded || isCurrent) && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed pb-2 pt-1 border-t border-parchment-200 dark:border-midnight-200/20 mt-2">
                              {phase.description}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Explainer / Voting System */}
          <div className="bg-gradient-to-br from-navy-500 to-navy-700 rounded-3xl p-8 shadow-card text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full blur-2xl" />
            
            <div className="flex items-center gap-2 mb-6">
              <Sparkles size={20} className="text-gold-400" />
              <h3 className="heading-sm font-bold text-white">How this election works</h3>
            </div>

            {timelineLoading ? (
              <div className="space-y-3 opacity-50">
                <Skeleton className="h-4 w-full bg-white/20" />
                <Skeleton className="h-4 w-5/6 bg-white/20" />
                <Skeleton className="h-4 w-4/6 bg-white/20" />
              </div>
            ) : timelineData?.votingSystem ? (
              <div className="prose-civic prose-invert max-w-none text-gray-200 text-sm">
                <ReactMarkdown>{timelineData.votingSystem}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-gray-300 text-sm">
                This election uses the <strong>{election.votingSystem}</strong> system. 
                {isAuthenticated ? " Ask the AI Assistant for a detailed breakdown." : " Sign in to ask the AI Assistant for a detailed breakdown."}
              </p>
            )}
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-6">
          
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-navy-500 dark:text-white mb-4 uppercase tracking-wider text-xs">Official Resources</h3>
              {election.officialWebsite ? (
                <a 
                  href={election.officialWebsite} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-midnight-200/10 hover:bg-gold-50 dark:hover:bg-gold-900/10 border border-gray-100 dark:border-gray-800 hover:border-gold-300 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-white dark:bg-midnight-500 flex items-center justify-center shadow-sm">
                    <Globe size={18} className="text-gray-400 group-hover:text-gold-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Electoral Commission</p>
                    <p className="text-xs text-gray-500">Visit official website</p>
                  </div>
                  <ExternalLink size={14} className="ml-auto text-gray-400 group-hover:text-gold-500" />
                </a>
              ) : (
                <p className="text-sm text-gray-500 italic">No official website listed.</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-parchment-100 dark:bg-midnight-500/50 border-none shadow-none">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-white dark:bg-midnight-200/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Sparkles className="text-gold-500" size={20} />
              </div>
              <h4 className="font-bold text-navy-500 dark:text-white text-sm mb-2">Have questions?</h4>
              <p className="text-xs text-gray-500 mb-4">ElectaGuide can explain the ballot measures, candidates, and requirements for this election.</p>
              <Button 
                className="w-full text-xs" 
                onClick={() => {
                  if(!isAuthenticated) return navigate('/login');
                  navigate('/chat', { state: { initialPrompt: `Can you explain the upcoming ${election.title} in ${election.country}?` } });
                }}
              >
                Ask AI Assistant
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </motion.div>
  );
}