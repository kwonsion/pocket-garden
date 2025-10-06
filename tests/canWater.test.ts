import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { canWater, isSameLocalDay, localMidnight, nextResetLocal, timeUntilNextWatering } from '../src/lib/time';

describe('canWater', () => {
  beforeEach(() => {
    // Mock Date.now() to a fixed time
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should allow watering after 24 hours', () => {
    const lastWatered = Date.now() - (25 * 60 * 60 * 1000); // 25 hours ago
    expect(canWater(lastWatered)).toBe(true);
  });

  it('should not allow watering within 24 hours', () => {
    const lastWatered = Date.now() - (23 * 60 * 60 * 1000); // 23 hours ago
    expect(canWater(lastWatered)).toBe(false);
  });

  it('should allow watering exactly at 24 hours', () => {
    const lastWatered = Date.now() - (24 * 60 * 60 * 1000); // exactly 24 hours ago
    expect(canWater(lastWatered)).toBe(true);
  });

  it('should respect custom cooldown period', () => {
    const lastWatered = Date.now() - (12 * 60 * 60 * 1000); // 12 hours ago
    expect(canWater(lastWatered, 6)).toBe(true); // 6 hour cooldown
    expect(canWater(lastWatered, 18)).toBe(false); // 18 hour cooldown
  });

  it('should handle edge case of very recent watering', () => {
    const lastWatered = Date.now() - (1000); // 1 second ago
    expect(canWater(lastWatered)).toBe(false);
  });

  it('should handle edge case of very old watering', () => {
    const lastWatered = Date.now() - (48 * 60 * 60 * 1000); // 48 hours ago
    expect(canWater(lastWatered)).toBe(true);
  });
});

describe('isSameLocalDay', () => {
  it('should return true for same day', () => {
    const date1 = new Date('2024-01-15T10:30:00');
    const date2 = new Date('2024-01-15T22:45:00');
    expect(isSameLocalDay(date1, date2)).toBe(true);
  });

  it('should return false for different days', () => {
    const date1 = new Date('2024-01-15T23:59:59');
    const date2 = new Date('2024-01-16T00:00:01');
    expect(isSameLocalDay(date1, date2)).toBe(false);
  });

  it('should handle midnight boundary correctly', () => {
    const date1 = new Date('2024-01-15T23:59:59');
    const date2 = new Date('2024-01-16T00:00:00');
    expect(isSameLocalDay(date1, date2)).toBe(false);
  });

  it('should handle same timestamp', () => {
    const date = new Date('2024-01-15T12:00:00');
    expect(isSameLocalDay(date, date)).toBe(true);
  });
});

describe('localMidnight', () => {
  it('should return midnight for given date', () => {
    const date = new Date('2024-01-15T15:30:45');
    const midnight = localMidnight(date);
    const expected = new Date('2024-01-15T00:00:00');
    expect(midnight).toBe(expected.getTime());
  });

  it('should handle different timezones correctly', () => {
    const date = new Date('2024-01-15T23:30:00');
    const midnight = localMidnight(date);
    const expected = new Date('2024-01-15T00:00:00');
    expect(midnight).toBe(expected.getTime());
  });
});

describe('nextResetLocal', () => {
  it('should return next midnight', () => {
    const date = new Date('2024-01-15T15:30:45');
    const nextMidnight = nextResetLocal(date);
    const expected = new Date('2024-01-16T00:00:00');
    expect(nextMidnight).toBe(expected.getTime());
  });

  it('should handle end of month correctly', () => {
    const date = new Date('2024-01-31T15:30:45');
    const nextMidnight = nextResetLocal(date);
    const expected = new Date('2024-02-01T00:00:00');
    expect(nextMidnight).toBe(expected.getTime());
  });
});

describe('timeUntilNextWatering', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return 0 when can water immediately', () => {
    const lastWatered = Date.now() - (25 * 60 * 60 * 1000); // 25 hours ago
    expect(timeUntilNextWatering(lastWatered)).toBe(0);
  });

  it('should return correct time remaining', () => {
    const lastWatered = Date.now() - (12 * 60 * 60 * 1000); // 12 hours ago
    const remaining = timeUntilNextWatering(lastWatered);
    expect(remaining).toBe(12 * 60 * 60 * 1000); // 12 hours in ms
  });

  it('should respect custom cooldown', () => {
    const lastWatered = Date.now() - (2 * 60 * 60 * 1000); // 2 hours ago
    const remaining = timeUntilNextWatering(lastWatered, 6); // 6 hour cooldown
    expect(remaining).toBe(4 * 60 * 60 * 1000); // 4 hours remaining
  });
});
