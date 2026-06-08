import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import type { ErrorBody } from '../contracts/error.contract';
import { messageOf } from '../utils/error-message';
import { ApiError } from '../utils/http-error';
import type { Logger } from '../utils/logger';

function toBody(error: ApiError): ErrorBody {
  return { error: { code: error.code, message: error.message } };
}

function zodMessage(error: ZodError): string {
  const issue = error.issues[0];
  if (issue === undefined) {
    return 'The request is invalid.';
  }
  const path = issue.path.join('.');
  return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
}

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error, _req, res, _next) => {
    if (error instanceof ApiError) {
      res.status(error.httpStatus).json(toBody(error));
      return;
    }
    if (error instanceof ZodError) {
      const apiError = ApiError.validation(zodMessage(error));
      res.status(apiError.httpStatus).json(toBody(apiError));
      return;
    }
    logger.error({ reason: messageOf(error) }, 'unhandled error');
    const apiError = ApiError.internal();
    res.status(apiError.httpStatus).json(toBody(apiError));
  };
}
