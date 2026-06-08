import { ERROR_CODES } from '../utils/http-error';
import { z } from '../openapi/zod';

export const ErrorBodySchema = z.object({
  error: z.object({
    code: z.enum(ERROR_CODES).openapi({ example: 'CITY_NOT_FOUND' }),
    message: z.string().openapi({ example: 'No matching city was found.' }),
  }),
});

export type ErrorBody = z.infer<typeof ErrorBodySchema>;
