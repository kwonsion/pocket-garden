import { describe, it, expect } from 'vitest';
import { 
  THRESHOLDS, 
  stageFromHydration, 
  progressWithinStage, 
  getNextStage, 
  hydrationToNextStage, 
  getGrowthInfo, 
  calculateWateringXP,
  type GrowthStage 
} from '../src/lib/growth';

describe('THRESHOLDS', () => {
  it('should have correct stage ranges', () => {
    expect(THRESHOLDS.SEED.min).toBe(0);
    expect(THRESHOLDS.SEED.max).toBe(20);
    expect(THRESHOLDS.SPROUT.min).toBe(20);
    expect(THRESHOLDS.SPROUT.max).toBe(40);
    expect(THRESHOLDS.SAPLING.min).toBe(40);
    expect(THRESHOLDS.SAPLING.max).toBe(60);
    expect(THRESHOLDS.YOUNG.min).toBe(60);
    expect(THRESHOLDS.YOUNG.max).toBe(80);
    expect(THRESHOLDS.MATURE.min).toBe(80);
    expect(THRESHOLDS.MATURE.max).toBe(100);
  });

  it('should have emojis for each stage', () => {
    expect(THRESHOLDS.SEED.emoji).toBe('🌱');
    expect(THRESHOLDS.SPROUT.emoji).toBe('🌿');
    expect(THRESHOLDS.SAPLING.emoji).toBe('🌳');
    expect(THRESHOLDS.YOUNG.emoji).toBe('🌿');
    expect(THRESHOLDS.MATURE.emoji).toBe('🌳');
  });
});

describe('stageFromHydration', () => {
  it('should return SEED for low hydration', () => {
    expect(stageFromHydration(0)).toBe('SEED');
    expect(stageFromHydration(10)).toBe('SEED');
    expect(stageFromHydration(19)).toBe('SEED');
  });

  it('should return SPROUT for 20-40% hydration', () => {
    expect(stageFromHydration(20)).toBe('SPROUT');
    expect(stageFromHydration(30)).toBe('SPROUT');
    expect(stageFromHydration(39)).toBe('SPROUT');
  });

  it('should return SAPLING for 40-60% hydration', () => {
    expect(stageFromHydration(40)).toBe('SAPLING');
    expect(stageFromHydration(50)).toBe('SAPLING');
    expect(stageFromHydration(59)).toBe('SAPLING');
  });

  it('should return YOUNG for 60-80% hydration', () => {
    expect(stageFromHydration(60)).toBe('YOUNG');
    expect(stageFromHydration(70)).toBe('YOUNG');
    expect(stageFromHydration(79)).toBe('YOUNG');
  });

  it('should return MATURE for 80-100% hydration', () => {
    expect(stageFromHydration(80)).toBe('MATURE');
    expect(stageFromHydration(90)).toBe('MATURE');
    expect(stageFromHydration(100)).toBe('MATURE');
  });

  it('should handle edge cases at boundaries', () => {
    expect(stageFromHydration(20)).toBe('SPROUT'); // Exact boundary
    expect(stageFromHydration(40)).toBe('SAPLING'); // Exact boundary
    expect(stageFromHydration(60)).toBe('YOUNG'); // Exact boundary
    expect(stageFromHydration(80)).toBe('MATURE'); // Exact boundary
  });

  it('should clamp values outside 0-100 range', () => {
    expect(stageFromHydration(-10)).toBe('SEED'); // Clamped to 0
    expect(stageFromHydration(150)).toBe('MATURE'); // Clamped to 100
  });
});

describe('progressWithinStage', () => {
  it('should return 0% at start of stage', () => {
    expect(progressWithinStage(0)).toBe(0); // Start of SEED
    expect(progressWithinStage(20)).toBe(0); // Start of SPROUT
    expect(progressWithinStage(40)).toBe(0); // Start of SAPLING
  });

  it('should return 100% at end of stage', () => {
    expect(progressWithinStage(19)).toBe(95); // Near end of SEED
    expect(progressWithinStage(39)).toBe(95); // Near end of SPROUT
    expect(progressWithinStage(59)).toBe(95); // Near end of SAPLING
    expect(progressWithinStage(100)).toBe(100); // End of MATURE
  });

  it('should return 50% at middle of stage', () => {
    expect(progressWithinStage(10)).toBe(50); // Middle of SEED (0-20)
    expect(progressWithinStage(30)).toBe(50); // Middle of SPROUT (20-40)
    expect(progressWithinStage(50)).toBe(50); // Middle of SAPLING (40-60)
  });

  it('should handle edge cases', () => {
    expect(progressWithinStage(15)).toBe(75); // 75% through SEED stage
    expect(progressWithinStage(35)).toBe(75); // 75% through SPROUT stage
  });
});

describe('getNextStage', () => {
  it('should return next stage correctly', () => {
    expect(getNextStage('SEED')).toBe('SPROUT');
    expect(getNextStage('SPROUT')).toBe('SAPLING');
    expect(getNextStage('SAPLING')).toBe('YOUNG');
    expect(getNextStage('YOUNG')).toBe('MATURE');
  });

  it('should return null for final stage', () => {
    expect(getNextStage('MATURE')).toBe(null);
  });

  it('should return null for invalid stage', () => {
    expect(getNextStage('INVALID' as GrowthStage)).toBe(null);
  });
});

describe('hydrationToNextStage', () => {
  it('should return 0 for final stage', () => {
    expect(hydrationToNextStage(100)).toBe(0); // Already at max
    expect(hydrationToNextStage(90)).toBe(0); // In MATURE stage
  });

  it('should calculate correct hydration needed', () => {
    expect(hydrationToNextStage(0)).toBe(20); // Need 20% to reach SPROUT
    expect(hydrationToNextStage(10)).toBe(10); // Need 10% more to reach SPROUT
    expect(hydrationToNextStage(30)).toBe(10); // Need 10% to reach SAPLING
    expect(hydrationToNextStage(50)).toBe(10); // Need 10% to reach YOUNG
    expect(hydrationToNextStage(70)).toBe(10); // Need 10% to reach MATURE
  });

  it('should handle edge cases', () => {
    expect(hydrationToNextStage(20)).toBe(20); // At SPROUT boundary, need 20% to reach SAPLING
    expect(hydrationToNextStage(40)).toBe(20); // At SAPLING boundary, need 20% to reach YOUNG
  });
});

describe('getGrowthInfo', () => {
  it('should return complete growth information', () => {
    const info = getGrowthInfo(30);
    
    expect(info.stage).toBe('SPROUT');
    expect(info.stageInfo).toEqual(THRESHOLDS.SPROUT);
    expect(info.progress).toBe(50); // 50% through SPROUT stage
    expect(info.nextStage).toBe('SAPLING');
    expect(info.hydrationToNext).toBe(10); // Need 10% to reach SAPLING
  });

  it('should handle final stage correctly', () => {
    const info = getGrowthInfo(90);
    
    expect(info.stage).toBe('MATURE');
    expect(info.nextStage).toBe(null);
    expect(info.hydrationToNext).toBe(0);
  });
});

describe('calculateWateringXP', () => {
  it('should calculate base XP from hydration gained', () => {
    expect(calculateWateringXP(0, 10)).toBe(10); // 10 hydration gained = 10 XP
    expect(calculateWateringXP(20, 35)).toBe(15); // 15 hydration gained = 15 XP
  });

  it('should give bonus XP for stage advancement', () => {
    // From SEED (19%) to SPROUT (21%) - stage advancement
    expect(calculateWateringXP(19, 21)).toBe(52); // 2 base + 50 bonus
    // From SPROUT (39%) to SAPLING (41%) - stage advancement  
    expect(calculateWateringXP(39, 41)).toBe(52); // 2 base + 50 bonus
  });

  it('should handle no hydration gain', () => {
    expect(calculateWateringXP(50, 50)).toBe(0); // No gain = 0 XP
    expect(calculateWateringXP(50, 45)).toBe(0); // Loss = 0 XP (capped at 0)
  });

  it('should handle large hydration gains', () => {
    expect(calculateWateringXP(0, 50)).toBe(100); // 50 hydration gained + stage advancement bonus
    expect(calculateWateringXP(0, 100)).toBe(150); // 100 hydration gained + stage advancement bonus
  });

  it('should handle multiple stage advancements', () => {
    // From SEED (19%) to SAPLING (41%) - two stage advancements
    expect(calculateWateringXP(19, 41)).toBe(72); // 22 base + 50 bonus (only one bonus per watering)
  });
});
