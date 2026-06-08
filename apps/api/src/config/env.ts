import { z } from 'zod';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface AppConfig {
  openWeatherApiKey: string;
  openWeatherBaseUrl: string;
  port: number;
  webOrigin: string[];
  cacheTtlSeconds: number;
  openWeatherTimeoutMs: number;
  logLevel: LogLevel;
}

const envSchema = z.object({
  OPENWEATHER_API_KEY: z.string().default(''),
  OPENWEATHER_BASE_URL: z.string().url().default('https://api.openweathermap.org'),
  PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.string().default('http://localhost:5173'),
  CACHE_TTL_SECONDS: z.coerce.number().int().nonnegative().default(600),
  OPENWEATHER_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

function parseOrigins(raw: string): string[] {
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.parse(source);
  return {
    openWeatherApiKey: parsed.OPENWEATHER_API_KEY,
    openWeatherBaseUrl: parsed.OPENWEATHER_BASE_URL,
    port: parsed.PORT,
    webOrigin: parseOrigins(parsed.WEB_ORIGIN),
    cacheTtlSeconds: parsed.CACHE_TTL_SECONDS,
    openWeatherTimeoutMs: parsed.OPENWEATHER_TIMEOUT_MS,
    logLevel: parsed.LOG_LEVEL,
  };
}
