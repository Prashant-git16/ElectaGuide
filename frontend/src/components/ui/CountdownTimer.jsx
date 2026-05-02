import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export function CountdownTimer({ targetDate, className }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0, isPast: false });

  useEffect(() => {
    if (!targetDate) return;

    const calculateTimeLeft = () => {
      const difference = new Date(targetDate) - new Date();
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0, isPast: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        mins: Math.floor((difference / 1000 / 60) % 60),
        secs: Math.floor((difference / 1000) % 60),
        isPast: false,
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isPast) {
    return <span className={cn("text-gray-500 font-medium", className)}>Event Passed</span>;
  }

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="bg-white dark:bg-midnight-500/50 border border-parchment-300 dark:border-midnight-200/20 rounded-lg px-2 py-1 min-w-[3rem] text-center shadow-sm">
        <span className="font-mono text-lg font-bold text-navy-600 dark:text-white">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[10px] uppercase tracking-wider text-gray-500 mt-1 font-semibold">{label}</span>
    </div>
  );

  return (
    <div className={cn("flex items-start gap-2", className)}>
      <TimeBlock value={timeLeft.days} label="Days" />
      <span className="text-gray-300 dark:text-gray-600 font-bold mt-1.5">:</span>
      <TimeBlock value={timeLeft.hours} label="Hrs" />
      <span className="text-gray-300 dark:text-gray-600 font-bold mt-1.5">:</span>
      <TimeBlock value={timeLeft.mins} label="Min" />
      <span className="text-gray-300 dark:text-gray-600 font-bold mt-1.5">:</span>
      <TimeBlock value={timeLeft.secs} label="Sec" />
    </div>
  );
}
