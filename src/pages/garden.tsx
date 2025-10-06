import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { PlantCard } from '../components/PlantCard';
import { StreakBadge } from '../components/StreakBadge';
import { Button } from '../components/Button';
import { useGarden } from '../context/GardenContext';
import { HydrationBar } from '../components/HydrationBar';
import { canWater, msToHMS, nextResetLocal, formatDate } from '../lib/time';
import { useLang } from '../lib/i18n';
import { useDebounce } from '../lib/useDebounce';
import InstallButton from '../components/InstallButton';

export const GardenPage: React.FC = () => {
  const { nickname, plantType, hydrationTotal, streak, lastWatered, water } = useGarden();
  const { t, tFmt, lang } = useLang() as any;
  
  // Memoize computed values
  const displayName = useMemo(() => nickname || 'My Plant', [nickname]);
  const species = useMemo(() => 
    plantType ? plantType.charAt(0).toUpperCase() + plantType.slice(1) : 'Plant',
    [plantType]
  );

  // Memoize water handler
  const handleWater = useCallback(() => {
    water();
  }, [water]);

  const [countdown, setCountdown] = useState<string>('');
  
  // Debounce countdown updates for performance
  const debouncedCountdown = useDebounce(countdown, 100);

  useEffect(() => {
    const update = () => {
      const can = lastWatered ? canWater(lastWatered) : true;
      if (can) {
        setCountdown('Ready');
        return;
      }
      const remaining = Math.max(0, nextResetLocal() - Date.now());
      const { formatted } = msToHMS(remaining);
      setCountdown(formatted);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [lastWatered]);

  const canWaterNow = !lastWatered ? true : canWater(lastWatered);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content" className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">{tFmt('gardenTitle', { name: displayName })}</h1>
          <StreakBadge streak={streak} />
        </header>
        
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" aria-labelledby="plant-status">
          <PlantCard 
            name={displayName}
            species={species}
            lastWatered={lastWatered}
            hydrationLevel={hydrationTotal}
          />
        </section>
        
        <section className="max-w-xl mx-auto mb-8" aria-labelledby="plant-stats">
          <h2 id="plant-stats" className="sr-only">Plant Statistics</h2>
          <p className="text-sm text-gray-600 mb-2" aria-label={`Streak: ${streak} days`}>
            🔥 {tFmt('streak', { n: streak })}
          </p>
          <p className="text-sm text-gray-600 mb-2">
            {t('lastWatered')}: {formatDate(lastWatered ?? null, lang)}
          </p>
          <div className="mb-2 flex justify-between text-sm text-gray-600">
            <span>{t('hydration')}</span>
            <span aria-live="polite">{tFmt('percent', { v: hydrationTotal })}</span>
          </div>
          <HydrationBar 
            value={hydrationTotal} 
            aria-label={`Plant hydration level: ${hydrationTotal}%`}
          />
        </section>

        <section className="text-center space-y-4" aria-labelledby="plant-actions">
          <h2 id="plant-actions" className="sr-only">Plant Actions</h2>
          <Button 
            onClick={handleWater} 
            className="disabled:opacity-50"
            disabled={!canWaterNow}
            aria-label={`${t('water')} plant. ${canWaterNow ? 'Ready to water' : `Next watering in ${countdown}`}`}
            aria-describedby="watering-status"
          >
            {t('water')}
          </Button>
          <p id="watering-status" className="text-sm text-gray-500" aria-live="polite">
            {t('timeUntilNext')}: {debouncedCountdown}
          </p>

          <section className="max-w-md mx-auto" aria-labelledby="embed-section">
            <h3 id="embed-section" className="block text-sm font-medium text-gray-700 mb-1">
              {t('embedThis')}
            </h3>
            <label htmlFor="embed-code" className="sr-only">Embed code for your website</label>
            <textarea
              id="embed-code"
              className="w-full h-16 p-2 text-xs font-mono border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              readOnly
              value={`<iframe src="/embed?theme=light&lang=${lang}" width="320" height="180"></iframe>`}
              onFocus={(e) => e.currentTarget.select()}
              aria-describedby="embed-help"
            />
            <p id="embed-help" className="mt-1 text-xs text-gray-500">
              Copy and paste into your site.
            </p>
          </section>

          <div className="pt-2">
            <InstallButton />
          </div>
        </section>
      </main>
    </div>
  );
};
