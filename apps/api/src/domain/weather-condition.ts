export const WEATHER_ICONS = [
  'clear-day',
  'clear-night',
  'cloudy',
  'rain',
  'thunderstorm',
  'snow',
  'mist',
  'unknown',
] as const;

export type WeatherIcon = (typeof WEATHER_ICONS)[number];
