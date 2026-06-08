import pino from 'pino';
import type { Logger } from 'pino';
import type { LogLevel } from '../config/env';

export function createLogger(level: LogLevel): Logger {
  return pino({
    level,
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: ['appid', '*.appid', 'OPENWEATHER_API_KEY'],
      remove: true,
    },
  });
}

export type { Logger };
