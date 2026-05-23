import 'server-only';

import { ApiClientError } from '@/lib/api/errors';
import type { ApiEnvelope } from '@/lib/api/types';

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

export interface SignInResponse {
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
}

function buildJsonHeaders(): Headers {
  return new Headers({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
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

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  if (response.status === 204) {
    return {
      statusCode: 204,
      message: 'No Content',
    };
  }

  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return (await response.json()) as ApiEnvelope<T>;
  }

  const text = await response.text();

  return {
    statusCode: response.status,
    message: text || response.statusText || 'Request failed',
  };
}

function ensureAuthCookiesIssued(response: Response): void {
  const hasAccessCookie = hasCookieInstruction(
    response.headers,
    AUTH_COOKIE_NAMES.accessToken,
  );
  const hasRefreshCookie = hasCookieInstruction(
    response.headers,
    AUTH_COOKIE_NAMES.refreshToken,
  );

  if (hasAccessCookie && hasRefreshCookie) {
    return;
  }

  throw new ApiClientError({
    message: 'Đăng nhập thành công nhưng backend không trả đủ auth cookies',
    statusCode: response.status || 500,
    raw: response,
  });
}

export async function signInWithGateway<TBody>(
  body: TBody,
): Promise<ApiEnvelope<SignInResponse>> {
  const response = await fetch(new URL(AUTH_ENDPOINTS.signIn, API_URL), {
    method: 'POST',
    headers: buildJsonHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const envelope = await parseEnvelope<SignInResponse>(response);

  if (!response.ok || envelope.error) {
    throw ApiClientError.fromEnvelope(envelope, response.status);
  }

  ensureAuthCookiesIssued(response);

  await syncAuthCookiesFromUpstreamToServer(response.headers, envelope.data);

  return envelope;
}

export async function signOutWithGateway(): Promise<ApiEnvelope<unknown>> {
  const session = await readSessionTokens();
  const cookie = buildAuthCookieHeader(session);

  const headers = new Headers({
    Accept: 'application/json',
  });

  if (cookie) {
    headers.set('Cookie', cookie);
  }

  const response = await fetch(new URL(AUTH_ENDPOINTS.signOut, API_URL), {
    method: 'POST',
    headers,
    cache: 'no-store',
  });

  const envelope = await parseEnvelope<unknown>(response);

  if (!response.ok || envelope.error) {
    throw ApiClientError.fromEnvelope(envelope, response.status);
  }

  await clearSessionCookies();

  return envelope;
}

export async function forgotPasswordWithGateway<TBody>(
  body: TBody,
): Promise<ApiEnvelope<unknown>> {
  const response = await fetch(
    new URL(AUTH_ENDPOINTS.forgotPassword, API_URL),
    {
      method: 'POST',
      headers: buildJsonHeaders(),
      body: JSON.stringify(body),
      cache: 'no-store',
    },
  );

  const envelope = await parseEnvelope<unknown>(response);

  if (!response.ok || envelope.error) {
    throw ApiClientError.fromEnvelope(envelope, response.status);
  }

  return envelope;
}

export async function resetPasswordWithGateway<TBody>(
  body: TBody,
): Promise<ApiEnvelope<unknown>> {
  const response = await fetch(new URL(AUTH_ENDPOINTS.resetPassword, API_URL), {
    method: 'POST',
    headers: buildJsonHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const envelope = await parseEnvelope<unknown>(response);

  if (!response.ok || envelope.error) {
    throw ApiClientError.fromEnvelope(envelope, response.status);
  }

  return envelope;
}
