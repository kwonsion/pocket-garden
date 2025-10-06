/**
 * Growth calculation utilities for plant development tracking
 */

/**
 * Hydration thresholds for different growth stages
 * Each stage represents a range of hydration levels
 */
export const THRESHOLDS = {
  // Seed stage: 0-20% hydration
  SEED: { min: 0, max: 20, name: 'Seed', emoji: '🌱' },
  
  // Sprout stage: 20-40% hydration  
  SPROUT: { min: 20, max: 40, name: 'Sprout', emoji: '🌿' },
  
  // Sapling stage: 40-60% hydration
  SAPLING: { min: 40, max: 60, name: 'Sapling', emoji: '🌳' },
  
  // Young plant stage: 60-80% hydration
  YOUNG: { min: 60, max: 80, name: 'Young Plant', emoji: '🌿' },
  
  // Mature stage: 80-100% hydration
  MATURE: { min: 80, max: 100, name: 'Mature', emoji: '🌳' }
} as const;

/**
 * Growth stage type for type safety
 */
export type GrowthStage = keyof typeof THRESHOLDS;

/**
 * Determine the current growth stage based on hydration level
 * @param hydration - Current hydration percentage (0-100)
 * @returns The current growth stage
 */
export const stageFromHydration = (hydration: number): GrowthStage => {
  // Clamp hydration to valid range
  const clampedHydration = Math.max(0, Math.min(100, hydration));
  
  // Find the stage that contains this hydration level
  for (const [stage, threshold] of Object.entries(THRESHOLDS)) {
    if (clampedHydration >= threshold.min && clampedHydration < threshold.max) {
      return stage as GrowthStage;
    }
  }
  
  // Handle the final stage (MATURE) which includes 100%
  if (clampedHydration === 100) {
    return 'MATURE';
  }
  
  // Fallback to seed stage for edge cases
  return 'SEED';
};

/**
 * Calculate progress within the current growth stage
 * @param hydration - Current hydration percentage (0-100)
 * @returns Progress percentage within current stage (0-100)
 */
export const progressWithinStage = (hydration: number): number => {
  const stage = stageFromHydration(hydration);
  const threshold = THRESHOLDS[stage];
  
  // Calculate how far through this stage we are
  const stageRange = threshold.max - threshold.min;
  const progressInStage = hydration - threshold.min;
  
  // For the final stage (MATURE), handle 100% case specially
  if (stage === 'MATURE' && hydration === 100) {
    return 100;
  }
  
  // Return percentage of progress within this stage
  return Math.max(0, Math.min(100, (progressInStage / stageRange) * 100));
};

/**
 * Get the next growth stage after the current one
 * @param currentStage - Current growth stage
 * @returns Next stage, or null if already at final stage
 */
export const getNextStage = (currentStage: GrowthStage): GrowthStage | null => {
  const stages: GrowthStage[] = ['SEED', 'SPROUT', 'SAPLING', 'YOUNG', 'MATURE'];
  const currentIndex = stages.indexOf(currentStage);
  
  if (currentIndex === -1 || currentIndex === stages.length - 1) {
    return null; // Invalid stage or already at final stage
  }
  
  return stages[currentIndex + 1];
};

/**
 * Calculate hydration needed to reach next stage
 * @param currentHydration - Current hydration percentage
 * @returns Hydration needed to reach next stage, or 0 if at max stage
 */
export const hydrationToNextStage = (currentHydration: number): number => {
  const currentStage = stageFromHydration(currentHydration);
  const nextStage = getNextStage(currentStage);
  
  if (!nextStage) {
    return 0; // Already at final stage
  }
  
  const nextThreshold = THRESHOLDS[nextStage];
  return Math.max(0, nextThreshold.min - currentHydration);
};

/**
 * Get growth stage information with progress details
 * @param hydration - Current hydration percentage
 * @returns Complete growth information
 */
export const getGrowthInfo = (hydration: number): {
  stage: GrowthStage;
  stageInfo: typeof THRESHOLDS[GrowthStage];
  progress: number;
  nextStage: GrowthStage | null;
  hydrationToNext: number;
} => {
  const stage = stageFromHydration(hydration);
  const stageInfo = THRESHOLDS[stage];
  const progress = progressWithinStage(hydration);
  const nextStage = getNextStage(stage);
  const hydrationToNext = hydrationToNextStage(hydration);
  
  return {
    stage,
    stageInfo,
    progress,
    nextStage,
    hydrationToNext
  };
};

/**
 * Calculate experience points gained from watering
 * @param hydrationBefore - Hydration level before watering
 * @param hydrationAfter - Hydration level after watering
 * @returns Experience points gained
 */
export const calculateWateringXP = (hydrationBefore: number, hydrationAfter: number): number => {
  const hydrationGained = Math.max(0, hydrationAfter - hydrationBefore);
  
  // Base XP is hydration gained
  const baseXP = Math.floor(hydrationGained);
  
  // Check for stage advancement
  const stageBefore = stageFromHydration(hydrationBefore);
  const stageAfter = stageFromHydration(hydrationAfter);
  
  // Only give bonus XP if we actually advanced to a new stage
  let bonusXP = 0;
  if (stageBefore !== stageAfter) {
    bonusXP = 50; // Bonus XP for reaching new stage
  }
  
  return baseXP + bonusXP;
};

