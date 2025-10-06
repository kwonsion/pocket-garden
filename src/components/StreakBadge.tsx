import React, { memo } from 'react';
import { useLang } from '../lib/i18n';

interface StreakBadgeProps {
  streak: number;
}

export const StreakBadge: React.FC<StreakBadgeProps> = memo(({ streak }) => {
  const { tFmt } = useLang();
  
  return (
    <div 
      className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium"
      role="status"
      aria-label={`Current streak: ${streak} days`}
      aria-live="polite"
    >
      <span aria-hidden="true">🔥</span>
      <span className="sr-only">Streak: </span>
      {tFmt('streak', { n: streak })}
    </div>
  );
});
