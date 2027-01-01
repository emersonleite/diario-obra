import { HttpStatusCode } from '@/types/http-status.enum';
import { clearAuthSession, getAccessToken } from './auth-storage';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly correlationId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

function generateCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `web-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options;
  const correlationId = generateCorrelationId();

  const headers = new Headers(customHeaders);
  headers.set('x-correlation-id', correlationId);

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = `Erro HTTP ${response.status}`;
    let respCorrelationId = correlationId;

    try {
      const errorBody = (await response.json()) as {
        message?: string | string[];
        correlationId?: string;
      };
      if (Array.isArray(errorBody.message)) {
        message = errorBody.message.join(', ');
      } else if (typeof errorBody.message === 'string') {
        message = errorBody.message;
      }
      if (errorBody.correlationId) {
        respCorrelationId = errorBody.correlationId;
      }
    } catch {
      // keep fallback HTTP message
    }

    if (
      response.status === HttpStatusCode.UNAUTHORIZED &&
      !skipAuth &&
      typeof window !== 'undefined'
    ) {
      clearAuthSession();
      window.location.href = '/login';
    }

    throw new ApiError(response.status, message, respCorrelationId);
  }

  if (response.status === HttpStatusCode.NO_CONTENT) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
};
