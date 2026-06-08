const MS_PER_SECOND = 1000;

const WEEKDAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

function shiftedDate(unixSeconds: number, offsetSeconds: number): Date {
  return new Date((unixSeconds + offsetSeconds) * MS_PER_SECOND);
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toLocalDateKey(unixSeconds: number, offsetSeconds: number): string {
  const date = shiftedDate(unixSeconds, offsetSeconds);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function localHour(unixSeconds: number, offsetSeconds: number): number {
  return shiftedDate(unixSeconds, offsetSeconds).getUTCHours();
}

export function weekdayLabel(unixSeconds: number, offsetSeconds: number, todayKey: string): string {
  if (toLocalDateKey(unixSeconds, offsetSeconds) === todayKey) {
    return 'Today';
  }
  return WEEKDAY_LABELS[shiftedDate(unixSeconds, offsetSeconds).getUTCDay()] ?? 'Unknown';
}

export function nowUnixSeconds(): number {
  return Math.floor(Date.now() / MS_PER_SECOND);
}
