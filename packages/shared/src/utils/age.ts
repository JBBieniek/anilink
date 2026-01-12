/**
 * Utility functions for calculating age from birth date
 */

/**
 * Calculate age in years from a birth date
 * @param birthDate The birth date to calculate from
 * @param referenceDate Optional reference date (defaults to now)
 * @returns Age in years (rounded down to nearest integer)
 */
export function calculateAge(
  birthDate: Date,
  referenceDate: Date = new Date()
): number {
  const birth = new Date(birthDate);
  const reference = new Date(referenceDate);

  let age = reference.getFullYear() - birth.getFullYear();
  const monthDiff = reference.getMonth() - birth.getMonth();

  // If birthday hasn't occurred this year yet, subtract 1
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && reference.getDate() < birth.getDate())
  ) {
    age--;
  }

  return Math.max(0, age); // Never return negative age
}

/**
 * Calculate age in months from a birth date (useful for young animals)
 * @param birthDate The birth date to calculate from
 * @param referenceDate Optional reference date (defaults to now)
 * @returns Age in months
 */
export function calculateAgeInMonths(
  birthDate: Date,
  referenceDate: Date = new Date()
): number {
  const birth = new Date(birthDate);
  const reference = new Date(referenceDate);

  const yearDiff = reference.getFullYear() - birth.getFullYear();
  const monthDiff = reference.getMonth() - birth.getMonth();
  const dayDiff = reference.getDate() - birth.getDate();

  let months = yearDiff * 12 + monthDiff;

  // If birthday hasn't occurred this month yet, subtract 1
  if (dayDiff < 0) {
    months--;
  }

  return Math.max(0, months); // Never return negative months
}

/**
 * Format age for display (e.g., "3 years", "8 months", "2 weeks")
 * @param birthDate The birth date to calculate from
 * @param referenceDate Optional reference date (defaults to now)
 * @returns Formatted age string
 */
export function formatAge(
  birthDate: Date,
  referenceDate: Date = new Date()
): string {
  const birth = new Date(birthDate);
  const reference = new Date(referenceDate);
  const diffMs = reference.getTime() - birth.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return "Unknown";
  }

  if (diffDays < 7) {
    return diffDays === 1 ? "1 day" : `${diffDays} days`;
  }

  if (diffDays < 60) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? "1 week" : `${weeks} weeks`;
  }

  const months = calculateAgeInMonths(birth, reference);
  if (months < 12) {
    return months === 1 ? "1 month" : `${months} months`;
  }

  const years = calculateAge(birth, reference);
  return years === 1 ? "1 year" : `${years} years`;
}
