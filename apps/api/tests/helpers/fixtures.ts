import type {
  ProviderCurrentWeather,
  ProviderForecast,
  ProviderGeoItem,
} from '../../src/clients/openweather.client';

export const CHICAGO_TZ_OFFSET = -18000;

export const FORECAST_ENTRY_COUNT = 40;

const THREE_HOURS_SECONDS = 10800;

export const chicagoGeoFixture: ProviderGeoItem[] = [
  { name: 'Chicago', lat: 41.8781, lon: -87.6298, country: 'US', state: 'Illinois' },
  { name: 'Chicago', lat: 40.1106, lon: -88.2073, country: 'US', state: 'Illinois' },
];

export function buildCurrentFixture(): ProviderCurrentWeather {
  return {
    coord: { lat: 41.8781, lon: -87.6298 },
    weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
    main: { temp: 80.3, feels_like: 82.1, humidity: 55 },
    wind: { speed: 8.2 },
    dt: 1749384000,
    name: 'Chicago',
    sys: { country: 'US' },
    timezone: CHICAGO_TZ_OFFSET,
  };
}

export function buildForecastFixture(
  baseUnix: number,
  count: number = FORECAST_ENTRY_COUNT,
): ProviderForecast {
  const list = Array.from({ length: count }, (_unused, index) => ({
    dt: baseUnix + index * THREE_HOURS_SECONDS,
    main: {
      temp: 70 + (index % 10),
      feels_like: 71 + (index % 10),
      temp_min: 64 + (index % 6),
      temp_max: 79 + (index % 4),
      humidity: 50 + (index % 20),
    },
    weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
    wind: { speed: 6 + (index % 5) },
    pop: (index % 10) / 10,
  }));
  return {
    city: {
      name: 'Chicago',
      country: 'US',
      coord: { lat: 41.8781, lon: -87.6298 },
      timezone: CHICAGO_TZ_OFFSET,
    },
    list,
  };
}
