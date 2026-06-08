import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { nowUnixSeconds } from '../../src/utils/dates';
import { buildCurrentFixture, buildForecastFixture, chicagoGeoFixture } from './fixtures';

const BASE_URL = 'https://api.openweathermap.org';

export const geocodeUrl = `${BASE_URL}/geo/1.0/direct`;
export const currentWeatherUrl = `${BASE_URL}/data/2.5/weather`;
export const forecastUrl = `${BASE_URL}/data/2.5/forecast`;

export const handlers = [
  http.get(geocodeUrl, ({ request }) => {
    const query = new URL(request.url).searchParams.get('q') ?? '';
    if (query.toLowerCase().includes('nowhere')) {
      return HttpResponse.json([]);
    }
    return HttpResponse.json(chicagoGeoFixture);
  }),
  http.get(currentWeatherUrl, () => HttpResponse.json(buildCurrentFixture())),
  http.get(forecastUrl, () => HttpResponse.json(buildForecastFixture(nowUnixSeconds()))),
];

export const server = setupServer(...handlers);
