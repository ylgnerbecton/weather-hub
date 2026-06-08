import { ApiError } from './http-error';

export function encodeCursor(value: number): string {
  return Buffer.from(String(value), 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string): number {
  const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
  const value = Number(decoded);
  if (!Number.isInteger(value)) {
    throw ApiError.validation('The pagination cursor is invalid.');
  }
  return value;
}
