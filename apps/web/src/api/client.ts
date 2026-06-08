import { API_BASE_URL } from '../config';
import { ApiClientError, toErrorCode } from './errors';

interface ErrorEnvelope {
  error?: { code?: unknown };
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      headers: { accept: 'application/json' },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiClientError('NETWORK_ERROR');
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorEnvelope | null;
    throw new ApiClientError(toErrorCode(body?.error?.code));
  }

  return (await response.json()) as T;
}
