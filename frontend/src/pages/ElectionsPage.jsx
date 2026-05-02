import React, { useState, useEffect } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { Search, Filter, X, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { electionService } from '@services/api';
import useAuthStore from '@store/authStore';
import { PageHeader } from '@components/ui/PageHeader';
import { ElectionCard } from '@components/ui/ElectionCard';
import { Skeleton } from '@components/ui/Skeleton';
import { EmptyState } from '@components/ui/EmptyState';
import { Button } from '@components/ui/Button';
import { Tooltip } from '@components/ui/Tooltip';

export default function ElectionsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();
  const { ref: loadMoreRef, inView } = useInView();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    country: '',
    type: '',
    status: 'Upcoming'
  });
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch elections (infinite scroll)
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError
  } = useInfiniteQuery({
    queryKey: ['elections', debouncedSearch, filters],
    queryFn: async ({ pageParam = 1 }) => {
      const params = {
        page: pageParam,
        limit: 12,
        ...filters,
      };
      if (debouncedSearch) {
        return electionService.search(debouncedSearch, params);
      }
      return electionService.getElections(params);
    },
    getNextPageParam: (lastPage) => {
      const { page, pages } = lastPage.data.data.pagination;
      return page < pages ? page + 1 : undefined;
    },
    select: (data) => data.pages.flatMap(page => page.data.data.elections)
  });

  // Load more when scrolling to bottom
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Save/Unsave Mutations
  const saveMutation = useMutation({
    mutationFn: (id) => electionService.save(id),
    onMutate: async (id) => {
      // Optimistic update
      const previousUser = queryClient.getQueryData(['auth', 'me']);
      queryClient.setQueryData(['auth', 'me'], old => {
        if (!old) return old;
        return { ...old, data: { ...old.data, user: { ...old.data.user, savedElections: [...old.data.user.savedElections, id] } } };
      });
      return { previousUser };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }); // update dashboard counts
    }
  });

  const unsaveMutation = useMutation({
    mutationFn: (id) => electionService.unsave(id),
    onMutate: async (id) => {
      const previousUser = queryClient.getQueryData(['auth', 'me']);
      queryClient.setQueryData(['auth', 'me'], old => {
        if (!old) return old;
        return { ...old, data: { ...old.data, user: { ...old.data.user, savedElections: old.data.user.savedElections.filter(savedId => savedId !== id) } } };
      });
      return { previousUser };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Elections Around the World" 
        description="Browse, search, and track upcoming and past elections globally. Save elections to build your personal dashboard."
      />

      {/* ── Search & Filter Bar ── */}
      <div className="bg-white dark:bg-midnight-500 rounded-2xl shadow-sm border border-parchment-300 dark:border-midnight-200/20 p-2 md:p-4">
        <div className="flex flex-col md:flex-row gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by country, type, or system (e.g. 'France President')"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-midnight-500/50 text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-colors"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filter Toggle Button */}
          <Button 
            variant={activeFilterCount > 0 ? "primary" : "outline"}
            className="md:w-auto h-12"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} className="mr-2" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </Button>
        </div>

        {/* Expandable Filters Area */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</label>
                  <select 
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-midnight-500 text-sm"
                  >
                    <option value="">All Statuses</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Past">Past</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Type</label>
                  <select 
                    value={filters.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-midnight-500 text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="General">General Election</option>
                    <option value="Local">Local/Municipal</option>
                    <option value="Primary">Primary</option>
                    <option value="Referendum">Referendum</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Region (Quick)</label>
                  <div className="flex gap-2">
                    {['United States', 'India', 'United Kingdom', 'European Union'].map(country => (
                      <button
                        key={country}
                        onClick={() => handleFilterChange('country', filters.country === country ? '' : country)}
                        className={`px-3 py-2 text-xs rounded-lg border transition-colors ${
                          filters.country === country 
                            ? 'bg-gold-50 border-gold-500 text-gold-700 dark:bg-gold-900/20 dark:text-gold-400' 
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400'
                        }`}
                      >
                        {country.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Active Filter Chips ── */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(filters).map(([k, v]) => {
            if (!v) return null;
            return (
              <span key={k} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-midnight-500 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300">
                <span className="capitalize text-gray-400">{k}:</span> <span className="font-semibold">{v}</span>
                <button onClick={() => handleFilterChange(k, '')} className="ml-1 hover:text-ember-500">
                  <X size={12} />
                </button>
              </span>
            );
          })}
          <button 
            onClick={() => setFilters({ country: '', type: '', status: '' })}
            className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2 ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* ── Results Grid ── */}
      {isError ? (
        <EmptyState
          icon={MapPin}
          title="Error loading elections"
          description="We couldn't fetch the election data. Please check your connection and try again."
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}
        </div>
      ) : data?.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No elections found"
          description={`No elections match your current search "${debouncedSearch}" or filters.`}
          action={<Button variant="outline" onClick={() => { setSearch(''); setFilters({country:'',type:'',status:''}); }}>Clear Search</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {data.map((election, i) => {
                const isSaved = user?.savedElections?.includes(election._id);
                return (
                  <motion.div
                    key={election._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: (i % 12) * 0.05 }}
                  >
                    <ElectionCard 
                      election={election} 
                      isAuthenticated={isAuthenticated}
                      isSaved={isSaved}
                      onSave={() => saveMutation.mutate(election._id)}
                      onUnsave={() => unsaveMutation.mutate(election._id)}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Infinite Scroll trigger */}
          <div ref={loadMoreRef} className="py-8 flex justify-center">
            {isFetchingNextPage && (
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Skeleton className="w-4 h-4 rounded-full animate-spin" /> Loading more...
              </div>
            )}
            {!hasNextPage && data.length > 0 && (
              <p className="text-gray-400 text-sm">You've reached the end of the list.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}