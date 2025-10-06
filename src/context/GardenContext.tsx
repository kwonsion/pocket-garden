import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { storage } from '../lib/storage';
import { canWater } from '../lib/time';

/**
 * Garden domain state kept in context and persisted to LocalStorage.
 */
export interface GardenState {
  nickname: string | null;
  plantType: string | null;
  hydrationTotal: number; // 0-100 cumulative hydration percentage
  lastWatered: number | null; // epoch ms
  streak: number; // consecutive days
}

const DEFAULT_STATE: GardenState = {
  nickname: null,
  plantType: null,
  hydrationTotal: 0,
  lastWatered: null,
  streak: 0,
};

const STORAGE_KEY = 'garden-state-v1';

type GardenAction =
  | { type: 'ONBOARD'; payload: { nickname: string; plantType: string } }
  | { type: 'WATER'; payload: { now: number; amount?: number; cooldownHours?: number } }
  | { type: 'RESET' };

function computeStreak(prev: GardenState, now: number): number {
  if (!prev.lastWatered) return 1; // first watering
  const last = new Date(prev.lastWatered);
  const current = new Date(now);
  // same local day: streak unchanged
  const sameDay = last.getFullYear() === current.getFullYear() &&
    last.getMonth() === current.getMonth() &&
    last.getDate() === current.getDate();
  if (sameDay) return prev.streak; 
  // next day: increment; otherwise reset to 1
  const nextDayCandidate = new Date(prev.lastWatered);
  nextDayCandidate.setDate(nextDayCandidate.getDate() + 1);
  const isConsecutive = nextDayCandidate.getFullYear() === current.getFullYear() &&
    nextDayCandidate.getMonth() === current.getMonth() &&
    nextDayCandidate.getDate() === current.getDate();
  return isConsecutive ? prev.streak + 1 : 1;
}

function reducer(state: GardenState, action: GardenAction): GardenState {
  switch (action.type) {
    case 'ONBOARD': {
      const { nickname, plantType } = action.payload;
      return { ...state, nickname, plantType };
    }
    case 'WATER': {
      const { now, amount = 10, cooldownHours = 24 } = action.payload;
      if (state.lastWatered && !canWater(state.lastWatered, cooldownHours)) {
        return state; // ignore if cooldown not passed
      }
      const newHydration = Math.max(0, Math.min(100, state.hydrationTotal + amount));
      const newStreak = computeStreak(state, now);
      return {
        ...state,
        hydrationTotal: newHydration,
        lastWatered: now,
        streak: newStreak,
      };
    }
    case 'RESET': {
      return { ...DEFAULT_STATE };
    }
    default:
      return state;
  }
}

interface GardenContextValue extends GardenState {
  onboard: (nickname: string, plantType: string) => void;
  water: (now?: number, amount?: number, cooldownHours?: number) => void;
  reset: () => void;
}

const Ctx = createContext<GardenContextValue | undefined>(undefined);

export const GardenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy initializer to load from storage once
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE, (initial) => {
    return storage.load<GardenState>(STORAGE_KEY, initial);
  });

  // Persist whenever state changes
  useEffect(() => {
    storage.save(STORAGE_KEY, state);
  }, [state]);

  const value: GardenContextValue = useMemo(() => ({
    ...state,
    onboard: (nickname, plantType) => dispatch({ type: 'ONBOARD', payload: { nickname, plantType } }),
    water: (now = Date.now(), amount = 10, cooldownHours = 24) =>
      dispatch({ type: 'WATER', payload: { now, amount, cooldownHours } }),
    reset: () => dispatch({ type: 'RESET' }),
  }), [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useGarden(): GardenContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useGarden must be used within GardenProvider');
  return ctx;
}


