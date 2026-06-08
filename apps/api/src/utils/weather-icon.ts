import type { WeatherIcon } from '../domain/weather-condition';

export function normalizeIcon(providerIcon: string | undefined): WeatherIcon {
  if (providerIcon === undefined || providerIcon.length < 2) {
    return 'unknown';
  }
  const code = providerIcon.slice(0, 2);
  const isNight = providerIcon.endsWith('n');
  switch (code) {
    case '01':
      return isNight ? 'clear-night' : 'clear-day';
    case '02':
    case '03':
    case '04':
      return 'cloudy';
    case '09':
    case '10':
      return 'rain';
    case '11':
      return 'thunderstorm';
    case '13':
      return 'snow';
    case '50':
      return 'mist';
    default:
      return 'unknown';
  }
}
