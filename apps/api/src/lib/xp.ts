/**
 * XP (Experience Points) calculation system for volunteer progression
 *
 * Formula: XP = Duration (minutes) x Activity Type Multiplier x Offer XP Multiplier
 */

// Activity type multipliers - based on difficulty and skill required
export const ACTIVITY_XP_MULTIPLIERS: Record<string, number> = {
  WALK: 1.0, // Standard baseline activity
  FEED: 0.8, // Basic care, less demanding
  CLEAN: 1.2, // Physical labor, more effort
  GROOM: 1.3, // Requires skill and patience
  PLAY: 0.9, // Important but lower skill requirement
  MEDICAL: 1.5, // Requires training and care
  TRANSPORT: 1.4, // Responsibility and logistics
  TRAINING: 1.3, // Skill-based activity
  PHOTO: 0.7, // Creative but less demanding
  OTHER: 1.0, // Default multiplier
};

// Level progression thresholds
// Level 0: 0 XP, Level 1: 100 XP, etc.
export const LEVEL_THRESHOLDS = [
  0, // Level 0
  100, // Level 1: ~1-2 weeks of casual volunteering
  300, // Level 2
  600, // Level 3
  1000, // Level 4
  1500, // Level 5: ~2-3 months
  2200, // Level 6
  3000, // Level 7
  4000, // Level 8
  5200, // Level 9
  6600, // Level 10: ~6-9 months
  8200, // Level 11
  10000, // Level 12
  12000, // Level 13
  14500, // Level 14
  17500, // Level 15: ~1-2 years
  21000, // Level 16
  25000, // Level 17
  30000, // Level 18
  36000, // Level 19 (max meaningful level)
];

export const MAX_LEVEL = LEVEL_THRESHOLDS.length - 1;

/**
 * Calculate XP earned from a single activity
 *
 * @param durationMinutes - Duration of the activity in minutes
 * @param activityType - Type of activity (WALK, FEED, etc.)
 * @param offerXpMultiplier - Shelter-configured multiplier (0.5-2.0)
 * @returns XP earned (rounded to nearest integer)
 */
export function calculateActivityXp(
  durationMinutes: number,
  activityType: string,
  offerXpMultiplier: number = 1.0
): number {
  const typeMultiplier =
    ACTIVITY_XP_MULTIPLIERS[activityType.toUpperCase()] || 1.0;
  return Math.round(durationMinutes * typeMultiplier * offerXpMultiplier);
}

/**
 * Calculate total XP from an array of activities
 *
 * @param activities - Array of activities with durationMinutes, activityType, and optional offerXpMultiplier
 * @returns Total XP
 */
export function calculateTotalXp(
  activities: Array<{
    durationMinutes: number;
    activityType: string;
    offerXpMultiplier?: number;
  }>
): number {
  return activities.reduce((total, activity) => {
    return (
      total +
      calculateActivityXp(
        activity.durationMinutes,
        activity.activityType,
        activity.offerXpMultiplier
      )
    );
  }, 0);
}

/**
 * Get level information from total XP
 *
 * @param totalXp - Total XP accumulated
 * @returns Object with level, XP within current level, and XP needed for next level
 */
export function calculateLevel(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  let level = 0;

  // Find the highest level threshold that totalXp exceeds
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXp >= LEVEL_THRESHOLDS[i]) {
      level = i;
      break;
    }
  }

  const currentLevelThreshold = LEVEL_THRESHOLDS[level];
  const nextLevelThreshold =
    level < MAX_LEVEL ? LEVEL_THRESHOLDS[level + 1] : LEVEL_THRESHOLDS[level];

  const currentLevelXp = totalXp - currentLevelThreshold;
  const nextLevelXp = nextLevelThreshold - currentLevelThreshold;
  const progressPercent =
    nextLevelXp > 0 ? Math.round((currentLevelXp / nextLevelXp) * 100) : 100;

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    progressPercent,
  };
}

/**
 * Get XP required to reach a specific level
 *
 * @param level - Target level (0-19)
 * @returns XP required
 */
export function getXpForLevel(level: number): number {
  if (level < 0) return 0;
  if (level >= LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[MAX_LEVEL];
  return LEVEL_THRESHOLDS[level];
}

/**
 * Get level title/badge name based on level
 *
 * @param level - Current level
 * @returns Level title
 */
export function getLevelTitle(level: number): string {
  if (level === 0) return "Newcomer";
  if (level <= 2) return "Helper";
  if (level <= 4) return "Caretaker";
  if (level <= 6) return "Guardian";
  if (level <= 9) return "Protector";
  if (level <= 12) return "Champion";
  if (level <= 15) return "Hero";
  if (level <= 18) return "Legend";
  return "Master";
}

/**
 * Estimate typical time to reach a level based on average activity
 * Assumes ~2-3 hours/week of volunteering at 1x multiplier
 *
 * @param level - Target level
 * @returns Estimated weeks to reach level
 */
export function estimateWeeksToLevel(level: number): number {
  const xpRequired = getXpForLevel(level);
  const avgXpPerWeek = 150; // ~2.5 hours/week at 1x multiplier
  return Math.ceil(xpRequired / avgXpPerWeek);
}
