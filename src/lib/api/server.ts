import 'server-only';

import { apiFetch } from './core';
import { ApiClientError, toApiClientError } from './errors';
import type { ApiEnvelope, ApiRequestOptions } from './types';

import {
  AUTH_COOKIE_NAMES,
  AUTH_ENDPOINTS,
  clearSessionCookies,
  readSessionTokens,
} from '@/lib/auth/session';
import {
  hasCookieInstruction,
  syncAuthCookiesFromUpstreamToServer,
} from '@/lib/auth/upstream-cookies';
import { API_URL } from '@/lib/env';

interface RefreshTokenResponse {
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
}

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  const contentType = response.headers.get('content-type') ?? '';

  if (response.status === 204) {
    return {
      statusCode: 204,
      message: 'No Content',
    };
  }

  if (contentType.includes('application/json')) {
    return (await response.json()) as ApiEnvelope<T>;
  }

  const text = await response.text();

  return {
    statusCode: response.status,
    message: text || response.statusText || 'Request failed',
  };
}

async function requestRefreshTokenByCookie(refreshToken: string): Promise<{
  response: Response;
  envelope: ApiEnvelope<RefreshTokenResponse>;
}> {
  const response = await fetch(new URL(AUTH_ENDPOINTS.refresh, API_URL), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Cookie: `${AUTH_COOKIE_NAMES.refreshToken}=${encodeURIComponent(refreshToken)}`,
    },
    cache: 'no-store',
  });

  const envelope = await parseEnvelope<RefreshTokenResponse>(response);

  return { response, envelope };
}

function buildAuthCookieHeader(session: {
  accessToken?: string;
  refreshToken?: string;
}): string | undefined {
  const parts: string[] = [];

  if (session.accessToken) {
    parts.push(
      `${AUTH_COOKIE_NAMES.accessToken}=${encodeURIComponent(session.accessToken)}`,
    );
  }

  if (session.refreshToken) {
    parts.push(
      `${AUTH_COOKIE_NAMES.refreshToken}=${encodeURIComponent(session.refreshToken)}`,
    );
  }

  return parts.length > 0 ? parts.join('; ') : undefined;
}

function mergeHeaders(
  existing?: HeadersInit,
  cookie?: string,
): HeadersInit | undefined {
  if (!cookie) {
    return existing;
  }

  const headers = new Headers(existing);
  headers.set('Cookie', cookie);

  return headers;
}

function isRefreshResponseUsable(
  response: Response,
  envelope: ApiEnvelope<RefreshTokenResponse>,
): boolean {
  if (!response.ok || envelope.error) {
    return false;
  }

  return hasCookieInstruction(response.headers, AUTH_COOKIE_NAMES.accessToken);
}

export async function serverApi<TData = unknown, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiEnvelope<TData>> {
  const session = await readSessionTokens();
  const cookie = buildAuthCookieHeader(session);
  return apiFetch<TData, TBody>(path, {
    ...options,
    baseUrl: API_URL,
    headers: mergeHeaders(options.headers, cookie),
  });
}

export async function serverActionApi<TData = unknown, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiEnvelope<TData>> {
  const session = await readSessionTokens();
  const cookie = buildAuthCookieHeader(session);

  try {
    return await apiFetch<TData, TBody>(path, {
      ...options,
      baseUrl: API_URL,
      headers: mergeHeaders(options.headers, cookie),
    });
  } catch (error) {
    const apiError = toApiClientError(error);

    if (apiError.statusCode !== 401 || !session.refreshToken) {
      throw apiError;
    }

    const refreshed = await requestRefreshTokenByCookie(session.refreshToken);

    if (!isRefreshResponseUsable(refreshed.response, refreshed.envelope)) {
      await clearSessionCookies();

      throw ApiClientError.fromEnvelope(
        refreshed.envelope,
        refreshed.response.status,
      );
    }

    await syncAuthCookiesFromUpstreamToServer(
      refreshed.response.headers,
      refreshed.envelope.data,
    );

    const nextSession = await readSessionTokens();
    const nextCookie = buildAuthCookieHeader(nextSession);

    if (!nextSession.accessToken || !nextCookie) {
      await clearSessionCookies();
      throw apiError;
    }

    return apiFetch<TData, TBody>(path, {
      ...options,
      baseUrl: API_URL,
      headers: mergeHeaders(options.headers, nextCookie),
    });
  }
}
