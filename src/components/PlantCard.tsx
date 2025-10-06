import React, { memo } from 'react';
import { formatDate } from '../lib/time';
import { useLang } from '../lib/i18n';

interface PlantCardProps {
  name: string;
  species: string;
  lastWatered?: number | null;
  hydrationLevel: number;
}

export const PlantCard: React.FC<PlantCardProps> = memo(({ 
  name, 
  species, 
  lastWatered, 
  hydrationLevel 
}) => {
  const { t, tFmt, lang } = useLang() as any;
  
  return (
    <article 
      className="bg-white rounded-lg shadow-md p-4 border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2"
      role="region"
      aria-labelledby={`plant-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <h3 id={`plant-${name.toLowerCase().replace(/\s+/g, '-')}`} className="text-lg font-semibold text-gray-800">
        {name}
      </h3>
      <p className="text-sm text-gray-600 mb-2" aria-label={`Species: ${species}`}>
        {species}
      </p>
      {typeof lastWatered === 'number' && (
        <p className="text-xs text-gray-500 mb-2" aria-label={`Last watered: ${formatDate(lastWatered, lang)}`}>
          {t('lastWatered')}: {formatDate(lastWatered, lang)}
        </p>
      )}
      <div className="flex items-center gap-2" role="group" aria-label="Plant hydration information">
        <span className="text-xs text-gray-600">{t('hydration')}:</span>
        <div 
          className="flex-1 bg-gray-200 rounded-full h-2"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hydrationLevel}
          aria-label={`Plant hydration level: ${hydrationLevel}%`}
        >
          <div 
            className="bg-green-500 h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${hydrationLevel}%` }}
            aria-hidden="true"
          />
        </div>
        <span className="text-xs text-gray-600" aria-live="polite">
          {tFmt('percent', { v: hydrationLevel })}
        </span>
      </div>
    </article>
  );
});
