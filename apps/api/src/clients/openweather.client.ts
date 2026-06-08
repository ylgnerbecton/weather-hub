import { z } from 'zod';
import type { AppConfig } from '../config/env';
import type { Units } from '../domain/units';
import { messageOf } from '../utils/error-message';
import { ApiError } from '../utils/http-error';
import type { Logger } from '../utils/logger';

const PROVIDER_PATHS = {
  geocode: '/geo/1.0/direct',
  current: '/data/2.5/weather',
  forecast: '/data/2.5/forecast',
} as const;

const GEOCODE_RESULT_LIMIT = 5;

const HTTP_STATUS = {
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  tooManyRequests: 429,
  serverErrorFloor: 500,
} as const;

const providerConditionSchema = z.object({
  id: z.number(),
  main: z.string(),
  description: z.string(),
  icon: z.string(),
});

const geoItemSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  country: z.string(),
  state: z.string().optional(),
});

const geoResponseSchema = z.array(geoItemSchema);

const currentWeatherSchema = z.object({
  coord: z.object({ lat: z.number(), lon: z.number() }),
  weather: z.array(providerConditionSchema),
  main: z.object({ temp: z.number(), feels_like: z.number(), humidity: z.number() }),
  wind: z.object({ speed: z.number() }),
  dt: z.number(),
  name: z.string(),
  sys: z.object({ country: z.string().optional() }),
  timezone: z.number(),
});

const forecastEntrySchema = z.object({
  dt: z.number(),
  main: z.object({
    temp: z.number(),
    feels_like: z.number(),
    temp_min: z.number(),
    temp_max: z.number(),
    humidity: z.number(),
  }),
  weather: z.array(providerConditionSchema),
  wind: z.object({ speed: z.number() }),
  pop: z.number().optional(),
});

const forecastSchema = z.object({
  city: z.object({
    name: z.string(),
    country: z.string().optional(),
    coord: z.object({ lat: z.number(), lon: z.number() }),
    timezone: z.number(),
  }),
  list: z.array(forecastEntrySchema),
});

export type ProviderGeoItem = z.infer<typeof geoItemSchema>;
export type ProviderCurrentWeather = z.infer<typeof currentWeatherSchema>;
export type ProviderForecast = z.infer<typeof forecastSchema>;
export type ProviderForecastEntry = z.infer<typeof forecastEntrySchema>;

interface RequestOptions {
  notFound?: () => ApiError;
}

export class OpenWeatherClient {
  private readonly config: AppConfig;
  private readonly logger: Logger;

  constructor(config: AppConfig, logger: Logger) {
    this.config = config;
    this.logger = logger;
  }

  async geocode(query: string): Promise<ProviderGeoItem[]> {
    const url = this.buildUrl(PROVIDER_PATHS.geocode, {
      q: query,
      limit: String(GEOCODE_RESULT_LIMIT),
    });
    const data = await this.request(url, 'geocoding');
    return geoResponseSchema.parse(data);
  }

  async currentWeather(lat: number, lon: number, units: Units): Promise<ProviderCurrentWeather> {
    const url = this.buildUrl(PROVIDER_PATHS.current, {
      lat: String(lat),
      lon: String(lon),
      units,
    });
    const data = await this.request(url, 'current weather', {
      notFound: () => ApiError.cityNotFound(),
    });
    return currentWeatherSchema.parse(data);
  }

  async forecast(lat: number, lon: number, units: Units): Promise<ProviderForecast> {
    const url = this.buildUrl(PROVIDER_PATHS.forecast, {
      lat: String(lat),
      lon: String(lon),
      units,
    });
    const data = await this.request(url, 'forecast', {
      notFound: () => ApiError.cityNotFound(),
    });
    return forecastSchema.parse(data);
  }

  private buildUrl(path: string, params: Record<string, string>): URL {
    const url = new URL(path, this.config.openWeatherBaseUrl);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    url.searchParams.set('appid', this.config.openWeatherApiKey);
    return url;
  }

  private async request(
    url: URL,
    operation: string,
    options: RequestOptions = {},
  ): Promise<unknown> {
    if (this.config.openWeatherApiKey.length === 0) {
      throw ApiError.missingApiKey();
    }

    let response: Response;
    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(this.config.openWeatherTimeoutMs),
        headers: { accept: 'application/json' },
      });
    } catch (error) {
      this.logger.warn({ operation, reason: messageOf(error) }, 'openweather request failed');
      throw ApiError.providerUnavailable();
    }

    if (!response.ok) {
      this.logger.warn(
        { operation, status: response.status },
        'openweather returned an error status',
      );
      throw this.mapErrorStatus(response.status, options);
    }

    try {
      return await response.json();
    } catch {
      throw ApiError.providerError('The weather provider returned a malformed response.');
    }
  }

  private mapErrorStatus(status: number, options: RequestOptions): ApiError {
    if (status === HTTP_STATUS.unauthorized || status === HTTP_STATUS.forbidden) {
      return ApiError.missingApiKey('The weather provider rejected the configured API key.');
    }
    if (status === HTTP_STATUS.notFound && options.notFound !== undefined) {
      return options.notFound();
    }
    if (status === HTTP_STATUS.tooManyRequests) {
      return ApiError.rateLimited();
    }
    if (status >= HTTP_STATUS.serverErrorFloor) {
      return ApiError.providerUnavailable();
    }
    return ApiError.providerError();
  }
}
