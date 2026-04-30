import { ApiClientError } from './errors';
import type { ApiEnvelope, ApiRequestOptions, QueryParams } from './types';

const DEFAULT_TIMEOUT_MS = 15_000;

function isAbsoluteUrl(input: string): boolean {
  return /^https?:\/\//i.test(input);
}

function buildUrl(path: string, baseUrl?: string, query?: QueryParams): string {
  const url = baseUrl
    ? new URL(path, baseUrl)
    : new URL(path, isAbsoluteUrl(path) ? undefined : 'http://local');

  if (query) {
    for (const [key, rawValue] of Object.entries(query)) {
      if (Array.isArray(rawValue)) {
        for (const item of rawValue) {
          if (item !== null && item !== undefined) {
            url.searchParams.append(key, String(item));
          }
        }
        continue;
      }

      if (rawValue !== null && rawValue !== undefined) {
        url.searchParams.set(key, String(rawValue));
      }
    }
  }

  if (baseUrl || isAbsoluteUrl(path)) {
    return url.toString();
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

function isBodyAllowed(method: string): boolean {
  return method !== 'GET' && method !== 'HEAD';
}

function toRequestBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === null || body === undefined) {
    return undefined;
  }

  if (
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body) ||
    typeof body === 'string'
  ) {
    return body as BodyInit;
  }

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return JSON.stringify(body);
}

function bindExternalSignal(
  externalSignal: AbortSignal | undefined,
  controller: AbortController,
): () => void {
  if (!externalSignal) {
    return () => {};
  }

  if (externalSignal.aborted) {
    controller.abort(externalSignal.reason);
    return () => {};
  }

  const onAbort = () => controller.abort(externalSignal.reason);
  externalSignal.addEventListener('abort', onAbort, { once: true });

  return () => externalSignal.removeEventListener('abort', onAbort);
}

async function parseEnvelope<TData>(
  response: Response,
): Promise<ApiEnvelope<TData>> {
  if (response.status === 204) {
    return {
      statusCode: 204,
      message: 'No Content',
    };
  }

  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return (await response.json()) as ApiEnvelope<TData>;
  }

  const text = await response.text();

  return {
    statusCode: response.status,
    message: text || response.statusText || 'Request failed',
  };
}

export async function apiFetch<TData = unknown, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiEnvelope<TData>> {
  const {
    method = 'GET',
    headers: inputHeaders,
    query,
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    baseUrl,
    cache = 'no-store',
    next,
    signal,
  } = options;

  const controller = new AbortController();
  const unbindSignal = bindExternalSignal(signal, controller);
  const timeoutId = setTimeout(() => {
    controller.abort(new Error('Request timeout'));
  }, timeoutMs);

  const headers = new Headers(inputHeaders);
  headers.set('Accept', 'application/json');

  try {
    const response = await fetch(buildUrl(path, baseUrl, query), {
      method,
      headers,
      body: isBodyAllowed(method) ? toRequestBody(body, headers) : undefined,
      signal: controller.signal,
      cache,
      ...(next ? { next } : {}),
    } as RequestInit & {
      next?: {
        revalidate?: number | false;
        tags?: string[];
      };
    });

    const envelope = await parseEnvelope<TData>(response);

    if (!response.ok) {
      throw ApiClientError.fromEnvelope(envelope, response.status);
    }

    if (envelope.error) {
      throw ApiClientError.fromEnvelope(envelope, response.status);
    }

    return envelope;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiClientError({
        message: 'Request timeout hoặc đã bị hủy',
        statusCode: 408,
        raw: error,
      });
    }

    if (error instanceof TypeError) {
      throw new ApiClientError({
        message: 'Không thể kết nối tới server',
        statusCode: 0,
        raw: error,
      });
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
    unbindSignal();
  }
}
