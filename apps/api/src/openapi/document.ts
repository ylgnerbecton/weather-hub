import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { buildRegistry } from './registry';

type OpenApiDocument = ReturnType<OpenApiGeneratorV3['generateDocument']>;

export function buildOpenApiDocument(): OpenApiDocument {
  const registry = buildRegistry();
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'WeatherHub BFF API',
      version: '1.0.0',
      description:
        'Backend-for-frontend over OpenWeather: geocoding, current weather, a 5-day forecast, and a cursor-paginated hourly forecast. The OpenWeather API key never reaches the browser.',
    },
    servers: [{ url: '/', description: 'Same origin as this documentation' }],
    tags: [
      { name: 'System', description: 'Operational endpoints' },
      { name: 'Weather', description: 'Location search and weather data' },
    ],
  });
}
