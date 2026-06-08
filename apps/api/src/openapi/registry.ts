import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { ErrorBodySchema } from '../contracts/error.contract';
import { HourlyPageSchema, HourlyQuerySchema } from '../contracts/hourly.contract';
import { LocationQuerySchema, LocationsResponseSchema } from '../contracts/location.contract';
import { WeatherQuerySchema, WeatherReportSchema } from '../contracts/weather.contract';
import { z } from './zod';

export function buildRegistry(): OpenAPIRegistry {
  const registry = new OpenAPIRegistry();

  const health = registry.register('Health', z.object({ status: z.literal('ok') }));
  const error = registry.register('ApiError', ErrorBodySchema);
  const locations = registry.register('LocationsResponse', LocationsResponseSchema);
  const weather = registry.register('WeatherReport', WeatherReportSchema);
  const hourly = registry.register('HourlyForecastPage', HourlyPageSchema);

  const jsonError = (description: string) => ({
    description,
    content: { 'application/json': { schema: error } },
  });

  registry.registerPath({
    method: 'get',
    path: '/api/health',
    summary: 'Liveness probe',
    tags: ['System'],
    responses: {
      200: {
        description: 'The service is healthy.',
        content: { 'application/json': { schema: health } },
      },
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/api/locations',
    summary: 'Search city candidates by free text',
    tags: ['Weather'],
    request: { query: LocationQuerySchema },
    responses: {
      200: {
        description: 'Matching locations (empty array when none match).',
        content: { 'application/json': { schema: locations } },
      },
      400: jsonError('The query failed validation.'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/api/weather',
    summary: 'Current weather and a 5-day forecast for a coordinate',
    tags: ['Weather'],
    request: { query: WeatherQuerySchema },
    responses: {
      200: {
        description: 'A normalized weather report.',
        content: { 'application/json': { schema: weather } },
      },
      400: jsonError('The coordinates failed validation.'),
      404: jsonError('No matching city was found.'),
      503: jsonError('The weather provider is unavailable.'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/api/forecast/hourly',
    summary: 'Cursor-paginated 3-hour forecast entries',
    tags: ['Weather'],
    request: { query: HourlyQuerySchema },
    responses: {
      200: {
        description: 'A page of hourly forecast entries.',
        content: { 'application/json': { schema: hourly } },
      },
      400: jsonError('The coordinates, limit, or cursor failed validation.'),
      503: jsonError('The weather provider is unavailable.'),
    },
  });

  return registry;
}
