import { NextRequest, NextResponse } from 'next/server';

import type { ApiEnvelope } from '@/lib/api/types';
import { API_URL } from '@/lib/env';

const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';
const ACCESS_TOKEN_EXP_COOKIE = 'access_token_exp';

const LOGIN_PATH = '/sign-in';
const AUTHENTICATED_REDIRECT_PATH = '/';

const REFRESH_ENDPOINT = '/api/v1/auth/refresh-token';

const ACCESS_TOKEN_EXP_SKEW_SECONDS = 60;

export const PROTECTED_PREFIXES = [
  '/account',
  '/dashboard',
  '/account',
  '/orders',
  '/checkout',
  '/admin',
];

const GUEST_ONLY_PREFIXES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
];

interface RefreshResponseData {
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
}

interface CookieInstruction {
  name: string;
  value: string;
  expiresAt?: string;
  shouldDelete: boolean;
}

interface RefreshedSession {
  accessToken: string;
  accessTokenExpiresAt?: string | null;
  refreshToken?: string;
  refreshTokenExpiresAt?: string | null;
}

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => {
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}

function buildLoginRedirectUrl(req: NextRequest): URL {
  const url = new URL(LOGIN_PATH, req.url);
  const next = `${req.nextUrl.pathname}${req.nextUrl.search}`;

  if (next && next !== LOGIN_PATH) {
    url.searchParams.set('next', next);
  }

  return url;
}

function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
  response.cookies.delete(ACCESS_TOKEN_EXP_COOKIE);
}

function parseAccessTokenExp(raw?: string): number | null {
  if (!raw) {
    return null;
  }

  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return null;
  }

  return value;
}

function isAccessTokenExpiredOrNearExpiry(
  accessTokenExp?: string,
  skewSeconds = ACCESS_TOKEN_EXP_SKEW_SECONDS,
): boolean {
  const exp = parseAccessTokenExp(accessTokenExp);

  if (!exp) {
    return true;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return exp <= nowInSeconds + skewSeconds;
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

function getMaxAgeFromExpiresAt(value?: string | null): number | undefined {
  const exp = toEpochSeconds(value);
  if (exp === undefined) {
    return undefined;
  }

  return Math.max(0, exp - Math.floor(Date.now() / 1000));
}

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

function findCookieInstruction(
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

async function parseJsonEnvelope<T>(
  response: Response,
): Promise<ApiEnvelope<T> | null> {
  const contentType = response.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return null;
  }

  try {
    return (await response.clone().json()) as ApiEnvelope<T>;
  } catch {
    return null;
  }
}

function setAuthCookiesOnResponse(
  response: NextResponse,
  refreshed: RefreshedSession,
): void {
  const accessMaxAge = getMaxAgeFromExpiresAt(refreshed.accessTokenExpiresAt);
  const accessExpEpoch = toEpochSeconds(refreshed.accessTokenExpiresAt);

  response.cookies.set({
    name: ACCESS_TOKEN_COOKIE,
    value: refreshed.accessToken,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(typeof accessMaxAge === 'number' ? { maxAge: accessMaxAge } : {}),
  });

  if (typeof accessExpEpoch === 'number') {
    response.cookies.set({
      name: ACCESS_TOKEN_EXP_COOKIE,
      value: String(accessExpEpoch),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      ...(typeof accessMaxAge === 'number' ? { maxAge: accessMaxAge } : {}),
    });
  } else {
    response.cookies.delete(ACCESS_TOKEN_EXP_COOKIE);
  }

  if (refreshed.refreshToken) {
    const refreshMaxAge = getMaxAgeFromExpiresAt(
      refreshed.refreshTokenExpiresAt,
    );

    response.cookies.set({
      name: REFRESH_TOKEN_COOKIE,
      value: refreshed.refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      ...(typeof refreshMaxAge === 'number' ? { maxAge: refreshMaxAge } : {}),
    });
  }
}

function buildMergedCookieHeader(
  req: NextRequest,
  updates: Record<string, string | null | undefined>,
): string {
  const map = new Map<string, string>();

  for (const cookie of req.cookies.getAll()) {
    map.set(cookie.name, cookie.value);
  }

  for (const [name, value] of Object.entries(updates)) {
    if (value === undefined) {
      continue;
    }

    if (value === null) {
      map.delete(name);
      continue;
    }

    map.set(name, value);
  }

  return Array.from(map.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}

async function tryRefreshSession(
  refreshToken: string,
): Promise<RefreshedSession | null> {
  const response = await fetch(new URL(REFRESH_ENDPOINT, API_URL), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Cookie: `${REFRESH_TOKEN_COOKIE}=${encodeURIComponent(refreshToken)}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const accessInstruction = findCookieInstruction(
    response.headers,
    ACCESS_TOKEN_COOKIE,
  );

  if (!accessInstruction || accessInstruction.shouldDelete) {
    return null;
  }

  const refreshInstruction = findCookieInstruction(
    response.headers,
    REFRESH_TOKEN_COOKIE,
  );

  if (refreshInstruction?.shouldDelete) {
    return null;
  }

  const envelope = await parseJsonEnvelope<RefreshResponseData>(response);

  return {
    accessToken: accessInstruction.value,
    accessTokenExpiresAt:
      accessInstruction.expiresAt ?? envelope?.data?.accessTokenExpiresAt,
    refreshToken: refreshInstruction?.value,
    refreshTokenExpiresAt:
      refreshInstruction?.expiresAt ?? envelope?.data?.refreshTokenExpiresAt,
  };
}

// async function ensureFreshSessionForProtectedRoute(
//   req: NextRequest,
//   accessToken?: string,
//   accessTokenExp?: string,
//   refreshToken?: string,
// ): Promise<NextResponse | null> {
//   if (accessToken && !isAccessTokenExpiredOrNearExpiry(accessTokenExp)) {
//     return null;
//   }

//   if (!refreshToken) {
//     const redirectResponse = NextResponse.redirect(buildLoginRedirectUrl(req));
//     clearAuthCookies(redirectResponse);
//     return redirectResponse;
//   }

//   const refreshed = await tryRefreshSession(refreshToken);

//   if (!refreshed) {
//     const redirectResponse = NextResponse.redirect(buildLoginRedirectUrl(req));
//     clearAuthCookies(redirectResponse);
//     return redirectResponse;
//   }

//   const requestHeaders = new Headers(req.headers);
//   requestHeaders.set(
//     'cookie',
//     buildMergedCookieHeader(req, {
//       [ACCESS_TOKEN_COOKIE]: refreshed.accessToken,
//       [ACCESS_TOKEN_EXP_COOKIE]:
//         typeof toEpochSeconds(refreshed.accessTokenExpiresAt) === 'number'
//           ? String(toEpochSeconds(refreshed.accessTokenExpiresAt))
//           : null,
//       [REFRESH_TOKEN_COOKIE]: refreshed.refreshToken,
//     }),
//   );

//   const nextResponse = NextResponse.next({
//     request: {
//       headers: requestHeaders,
//     },
//   });

//   setAuthCookiesOnResponse(nextResponse, refreshed);

//   return nextResponse;
// }

async function handleGuestOnlyRoute(
  req: NextRequest,
  accessToken?: string,
  accessTokenExp?: string,
  refreshToken?: string,
): Promise<NextResponse | null> {
  if (accessToken && !isAccessTokenExpiredOrNearExpiry(accessTokenExp)) {
    return NextResponse.redirect(new URL(AUTHENTICATED_REDIRECT_PATH, req.url));
  }

  if (!refreshToken) {
    return null;
  }

  const refreshed = await tryRefreshSession(refreshToken);

  if (!refreshed) {
    const nextResponse = NextResponse.next();
    clearAuthCookies(nextResponse);
    return nextResponse;
  }

  const redirectResponse = NextResponse.redirect(
    new URL(AUTHENTICATED_REDIRECT_PATH, req.url),
  );
  setAuthCookiesOnResponse(redirectResponse, refreshed);

  return redirectResponse;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const accessToken = req.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const accessTokenExp = req.cookies.get(ACCESS_TOKEN_EXP_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  const isProtectedRoute = matchesPrefix(pathname, PROTECTED_PREFIXES);
  const isGuestOnlyRoute = matchesPrefix(pathname, GUEST_ONLY_PREFIXES);

  // Refresh token nếu hết hạn — áp dụng cho MỌI route
  if (
    refreshToken &&
    isAccessTokenExpiredOrNearExpiry(accessTokenExp) &&
    !isGuestOnlyRoute
  ) {
    const refreshed = await tryRefreshSession(refreshToken);

    if (refreshed) {
      const requestHeaders = new Headers(req.headers);
      requestHeaders.set(
        'cookie',
        buildMergedCookieHeader(req, {
          [ACCESS_TOKEN_COOKIE]: refreshed.accessToken,
          [ACCESS_TOKEN_EXP_COOKIE]:
            typeof toEpochSeconds(refreshed.accessTokenExpiresAt) === 'number'
              ? String(toEpochSeconds(refreshed.accessTokenExpiresAt))
              : null,
          [REFRESH_TOKEN_COOKIE]: refreshed.refreshToken,
        }),
      );

      const nextResponse = NextResponse.next({
        request: { headers: requestHeaders },
      });
      setAuthCookiesOnResponse(nextResponse, refreshed);
      return nextResponse;
    }

    // Refresh thất bại: chỉ redirect nếu là protected route
    if (isProtectedRoute) {
      const redirectResponse = NextResponse.redirect(
        buildLoginRedirectUrl(req),
      );
      clearAuthCookies(redirectResponse);
      return redirectResponse;
    }

    // Storefront: xóa cookie hỏng, tiếp tục như guest
    const nextResponse = NextResponse.next();
    clearAuthCookies(nextResponse);
    return nextResponse;
  }

  // Protected route mà không có token nào
  if (isProtectedRoute && !accessToken) {
    const redirectResponse = NextResponse.redirect(buildLoginRedirectUrl(req));
    clearAuthCookies(redirectResponse);
    return redirectResponse;
  }

  if (isGuestOnlyRoute) {
    const response = await handleGuestOnlyRoute(
      req,
      accessToken,
      accessTokenExp,
      refreshToken,
    );
    if (response) return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|woff|woff2)$).*)',
  ],
};
