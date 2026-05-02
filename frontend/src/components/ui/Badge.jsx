import React from 'react';
import { cn } from '@/lib/utils';

const Badge = React.forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: 'badge bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    gold: 'badge-gold',
    navy: 'badge-navy',
    sage: 'badge-sage',
    ember: 'badge-ember',
  };

  return (
    <div
      ref={ref}
      className={cn(variants[variant], className)}
      {...props}
    />
  );
});

Badge.displayName = 'Badge';

export { Badge };
