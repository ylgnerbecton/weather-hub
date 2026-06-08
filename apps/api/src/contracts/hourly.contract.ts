import { HOURLY_PAGE_DEFAULT, HOURLY_PAGE_MAX } from '../domain/forecast';
import { IconSchema, LatitudeSchema, LongitudeSchema, UnitsSchema } from './common.contract';
import { z } from '../openapi/zod';

export const HourlyQuerySchema = z.object({
  lat: LatitudeSchema,
  lon: LongitudeSchema,
  units: UnitsSchema.default('imperial'),
  cursor: z
    .string()
    .optional()
    .openapi({ description: 'Opaque keyset cursor from a previous page.' }),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(HOURLY_PAGE_MAX)
    .default(HOURLY_PAGE_DEFAULT)
    .openapi({ example: HOURLY_PAGE_DEFAULT }),
});

export const HourlyForecastSchema = z.object({
  time: z.string().openapi({ example: '2026-06-08T15:00:00.000Z' }),
  temperature: z.number().openapi({ example: 78 }),
  feelsLike: z.number().openapi({ example: 80 }),
  condition: z.string().openapi({ example: 'Clouds' }),
  description: z.string().openapi({ example: 'broken clouds' }),
  icon: IconSchema,
  humidity: z.number().openapi({ example: 60 }),
  windSpeed: z.number().openapi({ example: 7 }),
  precipitationChance: z.number().openapi({ example: 0.2 }),
});

export const HourlyPageSchema = z.object({
  items: z.array(HourlyForecastSchema),
  nextCursor: z
    .string()
    .nullable()
    .openapi({ description: 'Cursor for the next page, or null on the last page.' }),
  hasMore: z.boolean(),
  timezoneOffset: z
    .number()
    .openapi({ description: 'Location timezone offset in seconds, for local time rendering.' }),
});

export type HourlyForecast = z.infer<typeof HourlyForecastSchema>;
export type HourlyPage = z.infer<typeof HourlyPageSchema>;
