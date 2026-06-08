import { http, HttpResponse } from 'msw';
import type { IHourlyForecast } from '../../src/types/hourly';
import type { ILocationsResponse } from '../../src/types/location';
import type { IWeatherReport } from '../../src/types/weather';

const API = 'http://localhost:3001';

export const chicagoLocations: ILocationsResponse = {
  items: [
    {
      id: '41.8781:-87.6298:US:Illinois:Chicago',
      name: 'Chicago',
      state: 'Illinois',
      country: 'US',
      lat: 41.8781,
      lon: -87.6298,
      label: 'Chicago, Illinois, US',
    },
    {
      id: '40.1106:-88.2073:US:Illinois:Champaign',
      name: 'Champaign',
      state: 'Illinois',
      country: 'US',
      lat: 40.1106,
      lon: -88.2073,
      label: 'Champaign, Illinois, US',
    },
  ],
};

export const chicagoWeather: IWeatherReport = {
  location: { name: 'Chicago', state: 'Illinois', country: 'US', lat: 41.8781, lon: -87.6298 },
  units: 'imperial',
  current: {
    temperature: 80,
    feelsLike: 82,
    condition: 'Clear',
    description: 'clear sky',
    icon: 'clear-day',
    humidity: 55,
    windSpeed: 8,
    observedAt: '2026-06-08T12:00:00.000Z',
  },
  forecast: [
    {
      date: '2026-06-08',
      weekday: 'Today',
      minTemp: 69,
      maxTemp: 81,
      condition: 'Clouds',
      description: 'scattered clouds',
      icon: 'cloudy',
    },
    {
      date: '2026-06-09',
      weekday: 'Tuesday',
      minTemp: 67,
      maxTemp: 83,
      condition: 'Rain',
      description: 'light rain',
      icon: 'rain',
    },
    {
      date: '2026-06-10',
      weekday: 'Wednesday',
      minTemp: 65,
      maxTemp: 79,
      condition: 'Clear',
      description: 'clear sky',
      icon: 'clear-day',
    },
    {
      date: '2026-06-11',
      weekday: 'Thursday',
      minTemp: 64,
      maxTemp: 78,
      condition: 'Snow',
      description: 'light snow',
      icon: 'snow',
    },
    {
      date: '2026-06-12',
      weekday: 'Friday',
      minTemp: 70,
      maxTemp: 85,
      condition: 'Thunderstorm',
      description: 'thunderstorm',
      icon: 'thunderstorm',
    },
  ],
  updatedAt: '2026-06-08T12:05:00.000Z',
};

const HOURLY_TOTAL = 16;
const TIMEZONE_OFFSET = -18000;
const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const BASE_TIME = Date.parse('2026-06-08T12:00:00.000Z');

const hourlyItems: IHourlyForecast[] = Array.from({ length: HOURLY_TOTAL }, (_unused, index) => ({
  time: new Date(BASE_TIME + index * THREE_HOURS_MS).toISOString(),
  temperature: 70 + index,
  feelsLike: 72 + index,
  condition: 'Clouds',
  description: 'scattered clouds',
  icon: 'cloudy',
  humidity: 55,
  windSpeed: 7,
  precipitationChance: 0.1,
}));

export const handlers = [
  http.get(`${API}/api/locations`, ({ request }) => {
    const query = new URL(request.url).searchParams.get('query') ?? '';
    if (query.toLowerCase().includes('nowhere')) {
      return HttpResponse.json({ items: [] });
    }
    return HttpResponse.json(chicagoLocations);
  }),
  http.get(`${API}/api/weather`, () => HttpResponse.json(chicagoWeather)),
  http.get(`${API}/api/forecast/hourly`, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const limit = Number(params.get('limit') ?? '8');
    const start = Number(params.get('cursor') ?? '0');
    const end = start + limit;
    const items = hourlyItems.slice(start, end);
    const hasMore = end < hourlyItems.length;
    return HttpResponse.json({
      items,
      nextCursor: hasMore ? String(end) : null,
      hasMore,
      timezoneOffset: TIMEZONE_OFFSET,
    });
  }),
];
