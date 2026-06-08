import { IconSchema, LatitudeSchema, LongitudeSchema, UnitsSchema } from './common.contract';
import { z } from '../openapi/zod';

export const WeatherQuerySchema = z.object({
  lat: LatitudeSchema,
  lon: LongitudeSchema,
  units: UnitsSchema.default('imperial'),
});

export const WeatherLocationSchema = z.object({
  name: z.string().openapi({ example: 'Chicago' }),
  state: z.string().nullable().openapi({ example: 'Illinois' }),
  country: z.string().openapi({ example: 'US' }),
  lat: z.number().openapi({ example: 41.8781 }),
  lon: z.number().openapi({ example: -87.6298 }),
});

export const CurrentWeatherSchema = z.object({
  temperature: z.number().openapi({ example: 80 }),
  feelsLike: z.number().openapi({ example: 82 }),
  condition: z.string().openapi({ example: 'Clear' }),
  description: z.string().openapi({ example: 'clear sky' }),
  icon: IconSchema,
  humidity: z.number().openapi({ example: 55 }),
  windSpeed: z.number().openapi({ example: 8 }),
  observedAt: z.string().openapi({ example: '2026-06-08T12:00:00.000Z' }),
});

export const DailyForecastSchema = z.object({
  date: z.string().openapi({ example: '2026-06-08' }),
  weekday: z.string().openapi({ example: 'Today' }),
  minTemp: z.number().openapi({ example: 69 }),
  maxTemp: z.number().openapi({ example: 81 }),
  condition: z.string().openapi({ example: 'Clouds' }),
  description: z.string().openapi({ example: 'scattered clouds' }),
  icon: IconSchema,
});

export const WeatherReportSchema = z.object({
  location: WeatherLocationSchema,
  units: UnitsSchema,
  current: CurrentWeatherSchema,
  forecast: z.array(DailyForecastSchema),
  updatedAt: z.string().openapi({ example: '2026-06-08T12:05:00.000Z' }),
});

export type WeatherLocation = z.infer<typeof WeatherLocationSchema>;
export type CurrentWeather = z.infer<typeof CurrentWeatherSchema>;
export type WeatherReport = z.infer<typeof WeatherReportSchema>;
