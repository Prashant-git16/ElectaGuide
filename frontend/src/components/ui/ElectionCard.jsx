import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Bookmark, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import { Card, CardContent } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { Tooltip } from './Tooltip';
import { formatDistanceToNow, isPast } from 'date-fns';

export function ElectionCard({ election, onSave, onUnsave, isSaved = false, isAuthenticated = false }) {
  if (!election) return null;

  const eventDate = new Date(election.date);
  const past = isPast(eventDate);
  const daysAway = !past ? formatDistanceToNow(eventDate, { addSuffix: true }) : 'Completed';
  
  const handleBookmarkClick = (e) => {
    e.preventDefault();
    if (isSaved && onUnsave) onUnsave(election._id);
    else if (!isSaved && onSave) onSave(election._id);
  };

  return (
    <Card hover className="h-full flex flex-col group relative overflow-hidden">
      {/* Decorative top border based on type */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${
        election.electionType === 'General' ? 'bg-navy-500' :
        election.electionType === 'Primary' ? 'bg-gold-500' :
        election.electionType === 'Local' ? 'bg-sage-500' : 'bg-ember-500'
      }`} />
      
      <CardContent className="flex-1 flex flex-col p-5 gap-3 pt-6">
        <div className="flex items-start justify-between gap-2">
          <Badge variant={
            election.electionType === 'General' ? 'navy' :
            election.electionType === 'Primary' ? 'gold' :
            election.electionType === 'Local' ? 'sage' : 'ember'
          }>
            {election.electionType}
          </Badge>
          
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded-md ${past ? 'bg-gray-100 text-gray-500 dark:bg-gray-800' : 'bg-gold-100 text-gold-800 dark:bg-gold-900/30 dark:text-gold-300'}`}>
              {daysAway}
            </span>
            
            {isAuthenticated && (
              <Tooltip content={isSaved ? "Remove bookmark" : "Save election"}>
                <button 
                  onClick={handleBookmarkClick}
                  className={`btn-icon p-1.5 -mr-1.5 transition-colors ${
                    isSaved 
                      ? 'text-gold-500 hover:text-gold-600 bg-gold-50 dark:bg-gold-900/20' 
                      : 'text-gray-400 hover:text-navy-500 dark:hover:text-gold-400'
                  }`}
                  aria-label={isSaved ? "Remove bookmark" : "Save election"}
                >
                  <Bookmark size={18} className={isSaved ? "fill-current" : ""} />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
        
        <div>
          <h3 className="heading-sm text-navy-500 dark:text-white line-clamp-2 leading-tight group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
            {election.title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5 font-medium">
            <Globe size={13} className="text-gray-400" />
            <span className="truncate">{election.country} {election.state ? `• ${election.state}` : ''}</span>
          </p>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 flex-1 my-1">
          {election.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-parchment-300 dark:border-midnight-200/20">
          <div className="text-xs font-semibold text-navy-600 dark:text-gray-300 flex items-center gap-1.5">
            <CalendarIcon size={14} className="text-gold-500" />
            {eventDate.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          
          <Link to={`/elections/${election._id}`} className="text-xs font-bold text-gold-600 dark:text-gold-400 hover:text-navy-600 dark:hover:text-white flex items-center gap-1 transition-colors group/link">
            Details
            <ArrowRight size={14} className="transition-transform group-hover/link:translate-x-1" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
