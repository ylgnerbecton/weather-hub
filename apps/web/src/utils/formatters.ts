import type { TUnits } from '../types/api';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MS_PER_SECOND = 1000;
const NOON_HOUR = 12;
const PERCENT = 100;

export function formatTemperature(value: number): string {
  return `${Math.round(value)}°`;
}

export function temperatureUnit(units: TUnits): string {
  return units === 'imperial' ? '°F' : '°C';
}

export function windUnit(units: TUnits): string {
  return units === 'imperial' ? 'mph' : 'm/s';
}

export function formatWind(value: number, units: TUnits): string {
  return `${Math.round(value)} ${windUnit(units)}`;
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * PERCENT)}%`;
}

function toLocalDate(isoTime: string, offsetSeconds: number): Date {
  return new Date(Date.parse(isoTime) + offsetSeconds * MS_PER_SECOND);
}

export function formatHour(isoTime: string, offsetSeconds: number): string {
  const hour24 = toLocalDate(isoTime, offsetSeconds).getUTCHours();
  const period = hour24 < NOON_HOUR ? 'AM' : 'PM';
  const hour12 = hour24 % NOON_HOUR === 0 ? NOON_HOUR : hour24 % NOON_HOUR;
  return `${hour12} ${period}`;
}

export function formatWeekdayShort(isoTime: string, offsetSeconds: number): string {
  return WEEKDAY_SHORT[toLocalDate(isoTime, offsetSeconds).getUTCDay()] ?? '';
}

export function formatUpdatedAt(isoTime: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(isoTime),
  );
}
