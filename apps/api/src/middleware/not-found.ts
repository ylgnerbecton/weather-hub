import type { RequestHandler } from 'express';
import { ApiError } from '../utils/http-error';

export function notFoundHandler(): RequestHandler {
  return (_req, _res, next) => {
    next(ApiError.notFound());
  };
}
