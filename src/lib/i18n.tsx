// src/lib/i18n.tsx
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type Lang = 'ko' | 'en';

const dict = {
  ko: {
    welcome: '환영합니다',
    water: '물주기',
    countdown: '다음 물주기까지',
    stage: '성장 단계',
    nickname: '닉네임',
    start: '시작하기',
    appTitle: '포켓 가든',
    choosePlant: '식물 선택',
    hydration: '수분',
    garden: '정원',
    timeUntilNext: '다음 물주기까지 남은 시간',
    embedThis: '정원 위젯 퍼가기',
    gardenTitle: "{name}의 정원",
    streak: "{n}일 연속",
    percent: "{v}%",
  },
  en: {
    welcome: 'Welcome',
    water: 'Water',
    countdown: 'Next watering in',
    stage: 'Stage',
    nickname: 'Nickname',
    start: 'Get started',
    appTitle: 'Pocket Garden',
    choosePlant: 'Choose a plant',
    hydration: 'Hydration',
    garden: 'Garden',
    timeUntilNext: 'Time until next watering',
    embedThis: 'Embed this garden',
    gardenTitle: "{name}'s garden",
    streak: "{n} day streak",
    percent: "{v}%",
  },
} as const;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
  tFmt: (k: string, vars?: Record<string, string | number>) => string;
};

const LangCtx = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('lang') : null;
    return (saved === 'en' || saved === 'ko') ? saved : 'ko';
  });

  const t = useMemo(
    () => (k: string) => {
      let s = String(dict[lang][k as keyof typeof dict.en] ?? dict.en[k as keyof typeof dict.en] ?? k);
      return s;
    },
    [lang]
  );

  const tFmt = useMemo(() => {
    return (k: string, vars: Record<string, string | number> = {}) => {
      let s = String(dict[lang][k as keyof typeof dict.en] ?? dict.en[k as keyof typeof dict.en] ?? k);
      for (const [vk, vv] of Object.entries(vars ?? {})) {
        // @ts-ignore
        s = s.replace(`{${vk}}`, String(vv));
      }
      return s;
    };
  }, [lang]);

  useEffect(() => {
    try { window.localStorage.setItem('lang', lang); } catch {}
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t, tFmt }), [lang, t, tFmt]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang() {
  const ctx = useContext(LangCtx);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}


