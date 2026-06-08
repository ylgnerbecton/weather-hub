import type { Express } from 'express';
import { createApp } from '../../src/app';
import type { AppConfig } from '../../src/config/env';

export function makeTestConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    openWeatherApiKey: 'test-api-key',
    openWeatherBaseUrl: 'https://api.openweathermap.org',
    port: 0,
    webOrigin: ['http://localhost:5173'],
    cacheTtlSeconds: 600,
    openWeatherTimeoutMs: 5000,
    logLevel: 'error',
    ...overrides,
  };
}

export function buildTestApp(overrides: Partial<AppConfig> = {}): Express {
  return createApp(makeTestConfig(overrides));
}
