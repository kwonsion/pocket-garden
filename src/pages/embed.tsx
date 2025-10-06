import React, { useEffect, useMemo } from 'react';
import { HydrationBar } from '../components/HydrationBar';
import { useGarden } from '../context/GardenContext';
import { stageFromHydration } from '../lib/growth';
import { useLang } from '../lib/i18n';

export const EmbedPage: React.FC = () => {
  const { nickname, plantType, hydrationTotal } = useGarden();
  const { t, tFmt, setLang } = useLang() as any;

  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const theme = params.get('theme') || 'light';
  const langParam = params.get('lang') || 'en';
  useEffect(() => {
    if (langParam === 'en' || langParam === 'ko') setLang(langParam);
    // only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDark = theme === 'dark';
  const bg = isDark ? 'bg-gray-900' : 'bg-white';
  const text = isDark ? 'text-gray-100' : 'text-gray-800';
  const subtext = isDark ? 'text-gray-300' : 'text-gray-600';
  const border = isDark ? 'border-gray-700' : 'border-gray-200';

  const displayName = nickname || 'Plant';
  const species = plantType ? plantType.charAt(0).toUpperCase() + plantType.slice(1) : 'Plant';

  const stage = stageFromHydration(hydrationTotal);

  return (
    <div className={`${bg} w-[320px] h-[180px] grid place-items-center`}>
      <div className={`${bg} border ${border} rounded-lg shadow-sm p-4 w-[300px]`}>
        <div className={`flex items-center justify-between ${text}`}>
          <span className="text-sm font-semibold truncate mr-2">{displayName} ({species})</span>
          <span className={`text-xs ${subtext}`}>{tFmt('percent', { v: hydrationTotal })}</span>
        </div>
        <div className={`text-xs ${subtext} mt-1`}>{t('stage')}: {stage}</div>
        <div className="mt-2">
          <HydrationBar value={hydrationTotal} />
        </div>
      </div>
    </div>
  );
};
