import { UNITS } from '../domain/units';
import { WEATHER_ICONS } from '../domain/weather-condition';
import { z } from '../openapi/zod';

export const UnitsSchema = z.enum(UNITS).openapi({
  description: 'Measurement system. imperial uses Fahrenheit and mph, metric uses Celsius and m/s.',
  example: 'imperial',
});

export const IconSchema = z.enum(WEATHER_ICONS).openapi({
  description: 'Provider-agnostic weather icon name.',
  example: 'clear-day',
});

export const LatitudeSchema = z.coerce.number().min(-90).max(90).openapi({ example: 41.8781 });

export const LongitudeSchema = z.coerce.number().min(-180).max(180).openapi({ example: -87.6298 });
