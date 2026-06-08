export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'CITY_NOT_FOUND',
  'WEATHER_PROVIDER_ERROR',
  'WEATHER_PROVIDER_UNAVAILABLE',
  'MISSING_API_KEY',
  'RATE_LIMITED',
  'NOT_FOUND',
  'INTERNAL_ERROR',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly httpStatus: number;

  constructor(code: ErrorCode, httpStatus: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.httpStatus = httpStatus;
  }

  static validation(message: string): ApiError {
    return new ApiError('VALIDATION_ERROR', 400, message);
  }

  static cityNotFound(message = 'No matching city was found.'): ApiError {
    return new ApiError('CITY_NOT_FOUND', 404, message);
  }

  static providerError(
    message = 'The weather provider returned an unexpected response.',
  ): ApiError {
    return new ApiError('WEATHER_PROVIDER_ERROR', 502, message);
  }

  static providerUnavailable(
    message = 'The weather provider is temporarily unavailable.',
  ): ApiError {
    return new ApiError('WEATHER_PROVIDER_UNAVAILABLE', 503, message);
  }

  static missingApiKey(
    message = 'The weather service is not configured with an API key.',
  ): ApiError {
    return new ApiError('MISSING_API_KEY', 500, message);
  }

  static rateLimited(message = 'The weather provider rate limit was exceeded.'): ApiError {
    return new ApiError('RATE_LIMITED', 429, message);
  }

  static notFound(message = 'Resource not found.'): ApiError {
    return new ApiError('NOT_FOUND', 404, message);
  }

  static internal(message = 'An unexpected error occurred.'): ApiError {
    return new ApiError('INTERNAL_ERROR', 500, message);
  }
}
