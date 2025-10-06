import React from 'react';

export type HydrationBarProps = { value: number };

export const HydrationBar: React.FC<HydrationBarProps> = ({ value }) => {
  const v = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className="w-full bg-gray-200 rounded" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}>
      <div className="bg-green-600 h-2 rounded" style={{ width: `${v}%` }} />
    </div>
  );
};
