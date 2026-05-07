import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { AUTH_COOKIE_NAMES, getMaxAgeFromExpiresAt } from '@/lib/auth/session';

export interface AuthTimingResponse {
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
}

type CookieInstruction = {
  name: string;
  value: string;
  expiresAt?: string;
  shouldDelete: boolean;
};

export type { CookieInstruction };

function splitCombinedSetCookieHeader(raw: string): string[] {
  return raw
    .split(/,(?=\s*[^;=,\s]+=[^;]*)/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getSetCookieHeaderValues(headers: Headers): string[] {
  const maybeHeaders = headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof maybeHeaders.getSetCookie === 'function') {
    const values = maybeHeaders.getSetCookie().filter(Boolean);

    if (values.length > 0) {
      return values;
    }
  }

  const raw = headers.get('set-cookie');
  if (!raw) {
    return [];
  }

  return splitCombinedSetCookieHeader(raw);
}

function parseCookieInstruction(
  rawSetCookie: string,
): CookieInstruction | null {
  const segments = rawSetCookie.split(';');
  const [nameValue, ...attributeParts] = segments;

  if (!nameValue) {
    return null;
  }

  const separatorIndex = nameValue.indexOf('=');
  if (separatorIndex < 0) {
    return null;
  }

  const name = nameValue.slice(0, separatorIndex).trim();
  const value = nameValue.slice(separatorIndex + 1).trim();

  if (!name) {
    return null;
  }

  let expiresAt: string | undefined;
  let maxAge: number | undefined;

  for (const attribute of attributeParts) {
    const trimmed = attribute.trim();
    const lower = trimmed.toLowerCase();

    if (lower.startsWith('expires=')) {
      const rawExpires = trimmed.slice('expires='.length).trim();
      const parsed = Date.parse(rawExpires);

      if (!Number.isNaN(parsed)) {
        expiresAt = new Date(parsed).toISOString();
      }
      continue;
    }

    if (lower.startsWith('max-age=')) {
      const parsed = Number(trimmed.slice('max-age='.length).trim());

      if (Number.isFinite(parsed)) {
        maxAge = parsed;
      }
    }
  }

  const isExpired =
    expiresAt !== undefined ? Date.parse(expiresAt) <= Date.now() : false;

  return {
    name,
    value,
    expiresAt,
    shouldDelete: value === '' || maxAge === 0 || isExpired,
  };
}

export function findCookieInstruction(
  headers: Headers,
  cookieName: string,
): CookieInstruction | null {
  const setCookies = getSetCookieHeaderValues(headers);

  for (let index = setCookies.length - 1; index >= 0; index -= 1) {
    const parsed = parseCookieInstruction(setCookies[index]);

    if (parsed?.name === cookieName) {
      return parsed;
    }
  }

  return null;
}

function toEpochSeconds(value?: string | null): number | undefined {
  if (!value) {
    return undefined;
  }

  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    return undefined;
  }

  return Math.floor(ms / 1000);
}

function baseCookieOptions(maxAge?: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    ...(typeof maxAge === 'number' ? { maxAge } : {}),
  };
}

export function hasCookieInstruction(
  headers: Headers,
  cookieName: string,
): boolean {
  return findCookieInstruction(headers, cookieName) !== null;
}

export function hasAnyAuthCookieInstruction(headers: Headers): boolean {
  return (
    hasCookieInstruction(headers, AUTH_COOKIE_NAMES.accessToken) ||
    hasCookieInstruction(headers, AUTH_COOKIE_NAMES.refreshToken)
  );
}

export async function syncAuthCookiesFromUpstreamToServer(
  headers: Headers,
  data?: AuthTimingResponse | null,
): Promise<void> {
  const store = await cookies();

  const accessInstruction = findCookieInstruction(
    headers,
    AUTH_COOKIE_NAMES.accessToken,
  );
  const refreshInstruction = findCookieInstruction(
    headers,
    AUTH_COOKIE_NAMES.refreshToken,
  );

  if (accessInstruction) {
    if (accessInstruction.shouldDelete) {
      store.delete(AUTH_COOKIE_NAMES.accessToken);
      store.delete(AUTH_COOKIE_NAMES.accessTokenExp);
    } else {
      const accessExpiresAt =
        accessInstruction.expiresAt ?? data?.accessTokenExpiresAt ?? undefined;
      const accessMaxAge = getMaxAgeFromExpiresAt(accessExpiresAt);
      const accessExpEpoch = toEpochSeconds(accessExpiresAt);

      store.set(
        AUTH_COOKIE_NAMES.accessToken,
        accessInstruction.value,
        baseCookieOptions(accessMaxAge),
      );

      if (typeof accessExpEpoch === 'number') {
        store.set(
          AUTH_COOKIE_NAMES.accessTokenExp,
          String(accessExpEpoch),
          baseCookieOptions(accessMaxAge),
        );
      } else {
        store.delete(AUTH_COOKIE_NAMES.accessTokenExp);
      }
    }
  }

  if (refreshInstruction) {
    if (refreshInstruction.shouldDelete) {
      store.delete(AUTH_COOKIE_NAMES.refreshToken);
    } else {
      const refreshExpiresAt =
        refreshInstruction.expiresAt ??
        data?.refreshTokenExpiresAt ??
        undefined;
      const refreshMaxAge = getMaxAgeFromExpiresAt(refreshExpiresAt);

      store.set(
        AUTH_COOKIE_NAMES.refreshToken,
        refreshInstruction.value,
        baseCookieOptions(refreshMaxAge),
      );
    }
  }
}

export function syncAuthCookiesFromUpstreamToResponse(
  response: NextResponse,
  headers: Headers,
  data?: AuthTimingResponse | null,
): void {
  const accessInstruction = findCookieInstruction(
    headers,
    AUTH_COOKIE_NAMES.accessToken,
  );
  const refreshInstruction = findCookieInstruction(
    headers,
    AUTH_COOKIE_NAMES.refreshToken,
  );

  if (accessInstruction) {
    if (accessInstruction.shouldDelete) {
      response.cookies.delete(AUTH_COOKIE_NAMES.accessToken);
      response.cookies.delete(AUTH_COOKIE_NAMES.accessTokenExp);
    } else {
      const accessExpiresAt =
        accessInstruction.expiresAt ?? data?.accessTokenExpiresAt ?? undefined;
      const accessMaxAge = getMaxAgeFromExpiresAt(accessExpiresAt);
      const accessExpEpoch = toEpochSeconds(accessExpiresAt);

      response.cookies.set({
        name: AUTH_COOKIE_NAMES.accessToken,
        value: accessInstruction.value,
        ...baseCookieOptions(accessMaxAge),
      });

      if (typeof accessExpEpoch === 'number') {
        response.cookies.set({
          name: AUTH_COOKIE_NAMES.accessTokenExp,
          value: String(accessExpEpoch),
          ...baseCookieOptions(accessMaxAge),
        });
      } else {
        response.cookies.delete(AUTH_COOKIE_NAMES.accessTokenExp);
      }
    }
  }

  if (refreshInstruction) {
    if (refreshInstruction.shouldDelete) {
      response.cookies.delete(AUTH_COOKIE_NAMES.refreshToken);
    } else {
      const refreshExpiresAt =
        refreshInstruction.expiresAt ??
        data?.refreshTokenExpiresAt ??
        undefined;
      const refreshMaxAge = getMaxAgeFromExpiresAt(refreshExpiresAt);

      response.cookies.set({
        name: AUTH_COOKIE_NAMES.refreshToken,
        value: refreshInstruction.value,
        ...baseCookieOptions(refreshMaxAge),
      });
    }
  }
}
