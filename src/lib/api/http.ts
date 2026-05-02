export interface ApiEnvelope<T> {
  statusCode: number;
  message: string;
  data?: T;
  error?: unknown;
}

export type QueryValue = string | number | boolean | Date | null | undefined;
export type QueryInput = object;
export type RequestBodyInput = BodyInit | object | unknown[] | null;

const BFF_API_PREFIX = '/api/backend/v1';

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, '');
}

export function buildApiPath(path: string): string {
  const normalizedPath = trimSlashes(path);

  if (normalizedPath.startsWith('api/v1/')) {
    return `${BFF_API_PREFIX}/${normalizedPath.slice('api/v1/'.length)}`;
  }

  if (normalizedPath.startsWith('v1/')) {
    return `${BFF_API_PREFIX}/${normalizedPath.slice('v1/'.length)}`;
  }

  return `${BFF_API_PREFIX}/${normalizedPath}`;
}

function appendQueryValue(
  params: URLSearchParams,
  key: string,
  value: unknown,
): void {
  if (value === undefined || value === null || value === '') {
    return;
  }

  if (value instanceof Date) {
    params.set(key, value.toISOString());
    return;
  }

  if (typeof value === 'object') {
    return;
  }

  params.set(key, String(value));
}

export function buildQueryString(query?: QueryInput): string {
  if (!query) {
    return '';
  }

  const params = new URLSearchParams();

  Object.entries(query as Record<string, unknown>).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => appendQueryValue(params, key, item));
      return;
    }

    appendQueryValue(params, key, value);
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

async function readResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';

  if (response.status === 204) {
    return undefined;
  }

  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();
  return text || undefined;
}

function isApiEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  return Boolean(
    value &&
    typeof value === 'object' &&
    'statusCode' in value &&
    'message' in value,
  );
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (isApiEnvelope<unknown>(body)) {
    if (typeof body.message === 'string' && body.message.length > 0) {
      return body.message;
    }

    if (typeof body.error === 'string') {
      return body.error;
    }
  }

  if (body && typeof body === 'object' && 'message' in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }

  return fallback;
}

export class ApiRequestError extends Error {
  statusCode: number;
  error?: unknown;

  constructor(message: string, statusCode: number, error?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.error = error;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  query?: QueryInput;
  body?: RequestBodyInput;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { query, body, headers, ...init } = options;
  const url = `${buildApiPath(path)}${buildQueryString(query)}`;
  const requestHeaders = new Headers(headers);
  let requestBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      typeof body === 'string'
    ) {
      requestBody = body;
    } else {
      requestHeaders.set('content-type', 'application/json');
      requestBody = JSON.stringify(body);
    }
  }

  const response = await fetch(url, {
    credentials: 'include',
    cache: 'no-store',
    ...init,
    headers: requestHeaders,
    body: requestBody,
  });

  const rawBody = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiRequestError(
      getErrorMessage(rawBody, 'Request failed'),
      response.status,
      isApiEnvelope<unknown>(rawBody) ? rawBody.error : rawBody,
    );
  }

  if (isApiEnvelope<T>(rawBody)) {
    return rawBody.data as T;
  }

  return rawBody as T;
}

export async function apiEnvelope<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const { query, body, headers, ...init } = options;
  const url = `${buildApiPath(path)}${buildQueryString(query)}`;
  const requestHeaders = new Headers(headers);
  let requestBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      typeof body === 'string'
    ) {
      requestBody = body;
    } else {
      requestHeaders.set('content-type', 'application/json');
      requestBody = JSON.stringify(body);
    }
  }

  const response = await fetch(url, {
    credentials: 'include',
    cache: 'no-store',
    ...init,
    headers: requestHeaders,
    body: requestBody,
  });

  const rawBody = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiRequestError(
      getErrorMessage(rawBody, 'Request failed'),
      response.status,
      isApiEnvelope<unknown>(rawBody) ? rawBody.error : rawBody,
    );
  }

  if (isApiEnvelope<T>(rawBody)) {
    return rawBody;
  }

  return {
    statusCode: response.status,
    message: response.statusText || 'OK',
    data: rawBody as T,
  };
}
