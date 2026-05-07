import 'server-only';

import type { ApiEnvelope } from '@/lib/api/types';
import { AUTH_COOKIE_NAMES, AUTH_ENDPOINTS } from '@/lib/auth/session';
import { findCookieInstruction } from '@/lib/auth/upstream-cookies';
import { API_URL } from '@/lib/env';

const ACCESS_TOKEN_EXP_SKEW_SECONDS = 60;

export interface RefreshedSession {
  accessToken: string;
  accessTokenExpiresAt?: string;
  refreshToken?: string;
  refreshTokenExpiresAt?: string;
  /** Headers from the upstream refresh response (carries Set-Cookie). */
  responseHeaders: Headers;
}

interface RefreshTokenEnvelopeData {
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
}

const inflight = new Map<string, Promise<RefreshedSession | null>>();

export function isAccessTokenExpiredOrNearExpiry(
  accessTokenExp?: string | number | null,
  skewSeconds = ACCESS_TOKEN_EXP_SKEW_SECONDS,
): boolean {
  if (accessTokenExp == null) {
    return true;
  }

  const exp =
    typeof accessTokenExp === 'number'
      ? accessTokenExp
      : Number(accessTokenExp);

  if (!Number.isFinite(exp)) {
    return true;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return exp <= nowInSeconds + skewSeconds;
}

async function performRefresh(
  refreshToken: string,
): Promise<RefreshedSession | null> {
  const response = await fetch(new URL(AUTH_ENDPOINTS.refresh, API_URL), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Cookie: `${AUTH_COOKIE_NAMES.refreshToken}=${encodeURIComponent(refreshToken)}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const accessInstruction = findCookieInstruction(
    response.headers,
    AUTH_COOKIE_NAMES.accessToken,
  );

  if (!accessInstruction || accessInstruction.shouldDelete) {
    return null;
  }

  const refreshInstruction = findCookieInstruction(
    response.headers,
    AUTH_COOKIE_NAMES.refreshToken,
  );

  if (refreshInstruction?.shouldDelete) {
    return null;
  }

  let envelopeData: RefreshTokenEnvelopeData | undefined;
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    try {
      const envelope = (await response
        .clone()
        .json()) as ApiEnvelope<RefreshTokenEnvelopeData>;
      envelopeData = envelope.data ?? undefined;
    } catch {
      // ignore body parse errors – cookies already validated above
    }
  }

  return {
    accessToken: accessInstruction.value,
    accessTokenExpiresAt:
      accessInstruction.expiresAt ??
      envelopeData?.accessTokenExpiresAt ??
      undefined,
    refreshToken: refreshInstruction?.value,
    refreshTokenExpiresAt:
      refreshInstruction?.expiresAt ??
      envelopeData?.refreshTokenExpiresAt ??
      undefined,
    responseHeaders: response.headers,
  };
}

/**
 * Refresh upstream session using the given refresh_token cookie value.
 *
 * Concurrent calls with the same refresh token are coalesced into a single
 * upstream request (single-flight) to avoid refresh storms when many client
 * requests race after access-token expiry.
 */
export function refreshSessionByCookie(
  refreshToken: string,
): Promise<RefreshedSession | null> {
  const existing = inflight.get(refreshToken);
  if (existing) {
    return existing;
  }

  const promise = performRefresh(refreshToken).finally(() => {
    inflight.delete(refreshToken);
  });

  inflight.set(refreshToken, promise);
  return promise;
}
