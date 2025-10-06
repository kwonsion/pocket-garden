/**
 * Time utility functions for plant care scheduling and tracking
 */

/**
 * Get the local midnight timestamp for a given date
 * @param date - The date to get midnight for (defaults to current date)
 * @returns Timestamp of midnight in local timezone
 */
export const localMidnight = (date: Date = new Date()): number => {
  const localDate = new Date(date);
  localDate.setHours(0, 0, 0, 0);
  return localDate.getTime();
};

/**
 * Get the next reset time (next midnight) in local timezone
 * @param fromDate - The date to calculate from (defaults to current date)
 * @returns Timestamp of next midnight
 */
export const nextResetLocal = (fromDate: Date = new Date()): number => {
  const nextMidnight = new Date(fromDate);
  nextMidnight.setDate(nextMidnight.getDate() + 1);
  nextMidnight.setHours(0, 0, 0, 0);
  return nextMidnight.getTime();
};

/**
 * Check if two dates are on the same local day
 * @param date1 - First date to compare
 * @param date2 - Second date to compare
 * @returns True if both dates are on the same local day
 */
export const isSameLocalDay = (date1: Date, date2: Date): boolean => {
  const midnight1 = localMidnight(date1);
  const midnight2 = localMidnight(date2);
  return midnight1 === midnight2;
};

/**
 * Check if a plant can be watered based on last watering time
 * @param lastWatered - Timestamp of last watering
 * @param cooldownHours - Hours to wait between waterings (default: 24)
 * @returns True if plant can be watered
 */
export const canWater = (lastWatered: number, cooldownHours: number = 24): boolean => {
  const now = Date.now();
  const cooldownMs = cooldownHours * 60 * 60 * 1000;
  return (now - lastWatered) >= cooldownMs;
};

/**
 * Convert milliseconds to hours, minutes, and seconds
 * @param ms - Milliseconds to convert
 * @returns Object with hours, minutes, seconds, and formatted string
 */
export const msToHMS = (ms: number): {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
} => {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const formatted = hours > 0 
    ? `${hours}h ${minutes}m ${seconds}s`
    : minutes > 0 
    ? `${minutes}m ${seconds}s`
    : `${seconds}s`;

  return { hours, minutes, seconds, formatted };
};

/**
 * Get time until next watering is allowed
 * @param lastWatered - Timestamp of last watering
 * @param cooldownHours - Hours to wait between waterings
 * @returns Time remaining in milliseconds, or 0 if can water now
 */
export const timeUntilNextWatering = (lastWatered: number, cooldownHours: number = 24): number => {
  const now = Date.now();
  const cooldownMs = cooldownHours * 60 * 60 * 1000;
  const timePassed = now - lastWatered;
  return Math.max(0, cooldownMs - timePassed);
};

/**
 * Format a timestamp as a readable date string
 * @param timestamp - Timestamp to format
 * @param includeTime - Whether to include time (default: false)
 * @returns Formatted date string
 */
export const formatTimestamp = (timestamp: number, includeTime: boolean = false): string => {
  const date = new Date(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(includeTime && {
      hour: '2-digit',
      minute: '2-digit'
    })
  };
  return date.toLocaleDateString(undefined, options);
};

/**
 * Locale-aware date formatting using Intl. Accepts 'ko' | 'en'.
 */
export function formatDate(ms: number | null, lang: 'ko' | 'en'): string {
  if (!ms) return '—';
  const date = new Date(ms);
  const locale = lang === 'ko' ? 'ko-KR' : 'en-US';
  const options: Intl.DateTimeFormatOptions = lang === 'ko'
    ? { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' }
    : { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' };
  return new Intl.DateTimeFormat(locale, options).format(date);
}
