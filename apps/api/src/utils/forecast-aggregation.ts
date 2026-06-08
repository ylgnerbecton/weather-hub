import { FORECAST_DAYS } from '../domain/forecast';
import type { WeatherIcon } from '../domain/weather-condition';
import { localHour, nowUnixSeconds, toLocalDateKey, weekdayLabel } from './dates';
import { roundTemperature } from './temperature';

const NOON_HOUR = 12;

export interface ForecastEntry {
  dt: number;
  temp: number;
  tempMin: number;
  tempMax: number;
  condition: string;
  description: string;
  icon: WeatherIcon;
}

export interface DailyForecast {
  date: string;
  weekday: string;
  minTemp: number;
  maxTemp: number;
  condition: string;
  description: string;
  icon: WeatherIcon;
}

function groupByLocalDate(
  entries: ForecastEntry[],
  offsetSeconds: number,
): Map<string, ForecastEntry[]> {
  const groups = new Map<string, ForecastEntry[]>();
  for (const entry of entries) {
    const key = toLocalDateKey(entry.dt, offsetSeconds);
    const bucket = groups.get(key);
    if (bucket === undefined) {
      groups.set(key, [entry]);
    } else {
      bucket.push(entry);
    }
  }
  return groups;
}

function pickRepresentative(entries: ForecastEntry[], offsetSeconds: number): ForecastEntry {
  let best: ForecastEntry | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const entry of entries) {
    const distance = Math.abs(localHour(entry.dt, offsetSeconds) - NOON_HOUR);
    if (best === undefined || distance < bestDistance) {
      best = entry;
      bestDistance = distance;
    }
  }
  if (best === undefined) {
    throw new Error('Cannot pick a representative entry from an empty day.');
  }
  return best;
}

export function aggregateForecast(
  entries: ForecastEntry[],
  offsetSeconds: number,
  days: number = FORECAST_DAYS,
  referenceUnix: number = nowUnixSeconds(),
): DailyForecast[] {
  const todayKey = toLocalDateKey(referenceUnix, offsetSeconds);
  const groups = groupByLocalDate(entries, offsetSeconds);
  const orderedKeys = [...groups.keys()].filter((key) => key >= todayKey).sort();

  const result: DailyForecast[] = [];
  for (const key of orderedKeys.slice(0, days)) {
    const dayEntries = groups.get(key) ?? [];
    const representative = pickRepresentative(dayEntries, offsetSeconds);
    const minTemp = roundTemperature(Math.min(...dayEntries.map((entry) => entry.tempMin)));
    const maxTemp = roundTemperature(Math.max(...dayEntries.map((entry) => entry.tempMax)));
    result.push({
      date: key,
      weekday: weekdayLabel(representative.dt, offsetSeconds, todayKey),
      minTemp,
      maxTemp,
      condition: representative.condition,
      description: representative.description,
      icon: representative.icon,
    });
  }
  return result;
}
