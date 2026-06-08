import { http, HttpResponse } from 'msw';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildForecastFixture } from './helpers/fixtures';
import { currentWeatherUrl, forecastUrl, server } from './helpers/openweather-server';
import { buildTestApp } from './helpers/test-app';
import { nowUnixSeconds } from '../src/utils/dates';

const CHICAGO = { lat: 41.8781, lon: -87.6298 };

describe('GET /api/weather', () => {
  it('rejects out-of-range coordinates', async () => {
    const response = await request(buildTestApp()).get('/api/weather').query({ lat: 999, lon: 0 });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns normalized current weather and a 5-day forecast', async () => {
    const response = await request(buildTestApp()).get('/api/weather').query(CHICAGO);
    expect(response.status).toBe(200);
    expect(response.body.units).toBe('imperial');
    expect(response.body.current).toMatchObject({
      temperature: 80,
      feelsLike: 82,
      condition: 'Clear',
      icon: 'clear-day',
      humidity: 55,
      windSpeed: 8,
    });
    expect(response.body.current.observedAt).toMatch(/Z$/);
    expect(Array.isArray(response.body.forecast)).toBe(true);
    expect(response.body.forecast.length).toBeGreaterThan(0);
    expect(response.body.forecast.length).toBeLessThanOrEqual(5);
    for (const day of response.body.forecast) {
      expect(day).toHaveProperty('weekday');
      expect(day).toHaveProperty('minTemp');
      expect(day).toHaveProperty('maxTemp');
      expect(day).toHaveProperty('icon');
    }
  });

  it('honors the metric units parameter', async () => {
    const response = await request(buildTestApp())
      .get('/api/weather')
      .query({ ...CHICAGO, units: 'metric' });
    expect(response.status).toBe(200);
    expect(response.body.units).toBe('metric');
  });

  it('maps a provider outage to a 503 response', async () => {
    server.use(http.get(forecastUrl, () => new HttpResponse(null, { status: 500 })));
    const response = await request(buildTestApp()).get('/api/weather').query(CHICAGO);
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('WEATHER_PROVIDER_UNAVAILABLE');
  });

  it('maps a rejected API key to a configuration error', async () => {
    server.use(http.get(currentWeatherUrl, () => new HttpResponse(null, { status: 401 })));
    const response = await request(buildTestApp()).get('/api/weather').query(CHICAGO);
    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe('MISSING_API_KEY');
  });

  it('returns MISSING_API_KEY when no key is configured', async () => {
    const response = await request(buildTestApp({ openWeatherApiKey: '' }))
      .get('/api/weather')
      .query(CHICAGO);
    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe('MISSING_API_KEY');
  });

  it('fetches the provider once for repeated identical requests', async () => {
    let forecastCalls = 0;
    const base = nowUnixSeconds();
    server.use(
      http.get(forecastUrl, () => {
        forecastCalls += 1;
        return HttpResponse.json(buildForecastFixture(base));
      }),
    );
    const app = buildTestApp();
    await request(app).get('/api/weather').query(CHICAGO);
    await request(app).get('/api/weather').query(CHICAGO);
    expect(forecastCalls).toBe(1);
  });
});
