import { describe, expect, it } from 'vitest';
import { aggregateForecast } from '../src/utils/forecast-aggregation';
import type { ForecastEntry } from '../src/utils/forecast-aggregation';

const THREE_HOURS = 3 * 60 * 60;
const ONE_DAY = 24 * 60 * 60;

function unix(year: number, month: number, day: number, hour: number): number {
  return Math.floor(Date.UTC(year, month, day, hour, 0, 0) / 1000);
}

function makeEntry(dt: number, overrides: Partial<ForecastEntry> = {}): ForecastEntry {
  return {
    dt,
    temp: 70,
    tempMin: 60,
    tempMax: 80,
    condition: 'Clouds',
    description: 'scattered clouds',
    icon: 'cloudy',
    ...overrides,
  };
}

function weekdayName(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month, day)).toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

describe('aggregateForecast', () => {
  it('groups entries by local day, computes rounded min and max, and labels the current day Today', () => {
    const reference = unix(2026, 5, 8, 9);
    const entries: ForecastEntry[] = [
      makeEntry(unix(2026, 5, 8, 9), { tempMin: 60.2, tempMax: 70.1 }),
      makeEntry(unix(2026, 5, 8, 12), {
        tempMin: 62.1,
        tempMax: 75.0,
        condition: 'Clear',
        description: 'clear sky',
        icon: 'clear-day',
      }),
      makeEntry(unix(2026, 5, 8, 15), { tempMin: 58.4, tempMax: 79.6 }),
      makeEntry(unix(2026, 5, 9, 12), {
        tempMin: 55.5,
        tempMax: 72.4,
        condition: 'Rain',
        description: 'light rain',
        icon: 'rain',
      }),
    ];

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      date: '2026-06-08',
      weekday: 'Today',
      minTemp: 58,
      maxTemp: 80,
      condition: 'Clear',
      icon: 'clear-day',
    });
    expect(result[1]).toMatchObject({
      date: '2026-06-09',
      weekday: weekdayName(2026, 5, 9),
      minTemp: 56,
      maxTemp: 72,
      condition: 'Rain',
      icon: 'rain',
    });
  });

  it('respects the timezone offset when assigning entries to a local day', () => {
    const entry = makeEntry(unix(2026, 5, 8, 2));
    const reference = unix(2026, 5, 6, 0);

    const utc = aggregateForecast([entry], 0, 5, reference);
    const behind = aggregateForecast([entry], -3 * 60 * 60, 5, reference);

    expect(utc[0]?.date).toBe('2026-06-08');
    expect(behind[0]?.date).toBe('2026-06-07');
  });

  it('returns at most the requested number of days', () => {
    const reference = unix(2026, 5, 8, 0);
    const entries = Array.from({ length: 7 }, (_unused, day) =>
      makeEntry(unix(2026, 5, 8, 12) + day * ONE_DAY),
    );

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result).toHaveLength(5);
  });

  it('returns fewer than five days when less data is available', () => {
    const reference = unix(2026, 5, 8, 0);
    const entries = [makeEntry(unix(2026, 5, 8, 12)), makeEntry(unix(2026, 5, 9, 12))];

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result).toHaveLength(2);
  });

  it('picks the entry closest to noon, breaking ties toward the earlier entry', () => {
    const reference = unix(2026, 5, 8, 0);
    const entries = [
      makeEntry(unix(2026, 5, 8, 10), { condition: 'Snow', icon: 'snow' }),
      makeEntry(unix(2026, 5, 8, 14), { condition: 'Mist', icon: 'mist' }),
    ];

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result[0]?.condition).toBe('Snow');
    expect(result[0]?.icon).toBe('snow');
  });

  it('selects the nearest entry to noon when no entry lands exactly on noon', () => {
    const reference = unix(2026, 5, 8, 0);
    const entries = [
      makeEntry(unix(2026, 5, 8, 6), { condition: 'Fog', icon: 'mist' }),
      makeEntry(unix(2026, 5, 8, 11), { condition: 'Clear', icon: 'clear-day' }),
      makeEntry(unix(2026, 5, 8, 21), { condition: 'Clouds', icon: 'cloudy' }),
    ];

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result[0]?.condition).toBe('Clear');
  });

  it('aggregates a realistic 3-hour series spanning multiple days into five days', () => {
    const reference = unix(2026, 5, 8, 0);
    const entries = Array.from({ length: 40 }, (_unused, index) =>
      makeEntry(unix(2026, 5, 8, 0) + index * THREE_HOURS),
    );

    const result = aggregateForecast(entries, 0, 5, reference);

    expect(result).toHaveLength(5);
    expect(result[0]?.date).toBe('2026-06-08');
    expect(result.every((day) => day.minTemp <= day.maxTemp)).toBe(true);
  });
});
