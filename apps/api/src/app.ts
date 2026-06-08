import cors from 'cors';
import express from 'express';
import type { Express } from 'express';
import { TtlCache } from './cache/ttl-cache';
import { OpenWeatherClient } from './clients/openweather.client';
import type { AppConfig } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { requestLogger } from './middleware/request-logger';
import { mountSwagger } from './openapi/swagger';
import { healthRouter } from './routes/health.routes';
import { hourlyRouter } from './routes/hourly.routes';
import { locationsRouter } from './routes/locations.routes';
import { weatherRouter } from './routes/weather.routes';
import { LocationService } from './services/location.service';
import { WeatherService } from './services/weather.service';
import { createLogger } from './utils/logger';

export function createApp(config: AppConfig): Express {
  const logger = createLogger(config.logLevel);
  const cache = new TtlCache(config.cacheTtlSeconds);
  const client = new OpenWeatherClient(config, logger);
  const locationService = new LocationService(client, cache);
  const weatherService = new WeatherService(client, cache);

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.webOrigin }));
  app.use(express.json());
  app.use(requestLogger(logger));

  app.use('/api/health', healthRouter());
  app.use('/api/locations', locationsRouter(locationService));
  app.use('/api/weather', weatherRouter(weatherService));
  app.use('/api/forecast/hourly', hourlyRouter(weatherService));
  mountSwagger(app);

  app.use(notFoundHandler());
  app.use(errorHandler(logger));
  return app;
}
