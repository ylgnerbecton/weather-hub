export type TErrorCode =
  | 'VALIDATION_ERROR'
  | 'CITY_NOT_FOUND'
  | 'WEATHER_PROVIDER_ERROR'
  | 'WEATHER_PROVIDER_UNAVAILABLE'
  | 'MISSING_API_KEY'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

const FRIENDLY_MESSAGES: Record<TErrorCode, string> = {
  CITY_NOT_FOUND:
    'Could not find a matching city. Try adding a country or state, for example: London, GB.',
  WEATHER_PROVIDER_UNAVAILABLE:
    'Weather data is temporarily unavailable. Please try again in a moment.',
  WEATHER_PROVIDER_ERROR: 'Weather data is temporarily unavailable. Please try again in a moment.',
  MISSING_API_KEY: 'The weather service is not configured. Please check the server environment.',
  RATE_LIMITED: 'Too many requests right now. Please wait a moment and try again.',
  VALIDATION_ERROR: 'That search was not valid. Please try a different city.',
  NETWORK_ERROR: 'Unable to reach the weather service. Check your connection and try again.',
  NOT_FOUND: 'That resource could not be found.',
  INTERNAL_ERROR: 'Something went wrong. Please try again.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

const KNOWN_CODES = Object.keys(FRIENDLY_MESSAGES) as TErrorCode[];

export function toErrorCode(value: unknown): TErrorCode {
  return typeof value === 'string' && (KNOWN_CODES as string[]).includes(value)
    ? (value as TErrorCode)
    : 'UNKNOWN';
}

export class ApiClientError extends Error {
  readonly code: TErrorCode;

  constructor(code: TErrorCode) {
    super(FRIENDLY_MESSAGES[code]);
    this.name = 'ApiClientError';
    this.code = code;
  }
}
