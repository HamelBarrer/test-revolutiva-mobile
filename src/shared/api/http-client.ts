import type { ApiError } from './api.types';
import { ApiErrorCode } from './api.types';
import { API_TIMEOUT_MS } from '@/shared/constants/api.constants';

export type { ApiError };

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly apiError: ApiError,
  ) {
    super(apiError.message);
    this.name = 'HttpError';
  }
}

export class NetworkError extends Error {
  constructor() {
    super('No se pudo conectar al servidor. Verifica tu conexión.');
    this.name = 'NetworkError';
  }
}

export async function request<T>(baseUrl: string, path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options?.headers,
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const apiError: ApiError = await response.json().catch(() => ({
        code: ApiErrorCode.UNKNOWN_ERROR,
        message: `Error HTTP ${response.status}`,
      }));
      throw new HttpError(response.status, apiError);
    }

    return response.json() as Promise<T>;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof HttpError) throw err;
    throw new NetworkError();
  }
}
