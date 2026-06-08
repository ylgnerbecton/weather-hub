import { createApp } from './app';
import { loadConfig } from './config/env';
import { createLogger } from './utils/logger';

function main(): void {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);
  const app = createApp(config);

  if (config.openWeatherApiKey.length === 0) {
    logger.warn(
      'OPENWEATHER_API_KEY is not set; weather requests will fail until it is configured.',
    );
  }

  app.listen(config.port, () => {
    logger.info({ port: config.port }, 'weatherhub bff listening');
  });
}

main();
