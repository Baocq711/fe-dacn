import 'server-only';

import { cookies } from 'next/headers';

export const AUTH_COOKIE_NAMES = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token',
  accessTokenExp: 'access_token_exp',
} as const;

export const AUTH_ENDPOINTS = {
  signIn: '/api/v1/auth/sign-in',
  signUp: '/api/v1/auth/sign-up',
  signUpOtp: '/api/v1/auth/sign-up/otp',
  signOut: '/api/v1/auth/sign-out',
  refresh: '/api/v1/auth/refresh-token',
  changePassword: '/api/v1/auth/change-password',
  forgotPassword: '/api/v1/auth/forgot-password',
  resetPassword: '/api/v1/auth/reset-password',
  googleStart: '/api/v1/auth/google',
  googleCallback: '/api/v1/auth/google/callback',
} as const;

export const USER_ENDPOINTS = {
  me: '/api/v1/users/me',
  myPermissions: '/api/v1/users/me/permissions',
} as const;

export interface SessionTokens {
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: string | number | Date | null;
  refreshTokenExpiresAt?: string | number | Date | null;
}

function toEpochSeconds(
  value?: string | number | Date | null,
): number | undefined {
  if (value == null) {
    return undefined;
  }

  if (typeof value === 'number') {
    return Math.floor(value);
  }

  if (value instanceof Date) {
    return Math.floor(value.getTime() / 1000);
  }

  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    return undefined;
  }

  return Math.floor(ms / 1000);
}

export function getMaxAgeFromExpiresAt(
  value?: string | number | Date | null,
): number | undefined {
  const exp = toEpochSeconds(value);
  if (exp === undefined) {
    return undefined;
  }

  return Math.max(0, exp - Math.floor(Date.now() / 1000));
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

export async function readSessionTokens(): Promise<{
  accessToken?: string;
  refreshToken?: string;
  accessTokenExp?: number;
}> {
  const store = await cookies();

  const rawExp = store.get(AUTH_COOKIE_NAMES.accessTokenExp)?.value;
  const accessTokenExp =
    rawExp && !Number.isNaN(Number(rawExp)) ? Number(rawExp) : undefined;

  return {
    accessToken: store.get(AUTH_COOKIE_NAMES.accessToken)?.value,
    refreshToken: store.get(AUTH_COOKIE_NAMES.refreshToken)?.value,
    accessTokenExp,
  };
}

export async function writeSessionCookies(
  tokens: SessionTokens,
): Promise<void> {
  const store = await cookies();

  const accessMaxAge = getMaxAgeFromExpiresAt(tokens.accessTokenExpiresAt);
  const refreshMaxAge = getMaxAgeFromExpiresAt(tokens.refreshTokenExpiresAt);
  const accessExpEpoch = toEpochSeconds(tokens.accessTokenExpiresAt);

  if (tokens.accessToken) {
    store.set(
      AUTH_COOKIE_NAMES.accessToken,
      tokens.accessToken,
      baseCookieOptions(accessMaxAge),
    );
  }

  if (tokens.refreshToken) {
    store.set(
      AUTH_COOKIE_NAMES.refreshToken,
      tokens.refreshToken,
      baseCookieOptions(refreshMaxAge),
    );
  }

  if (typeof accessExpEpoch === 'number') {
    store.set(
      AUTH_COOKIE_NAMES.accessTokenExp,
      String(accessExpEpoch),
      baseCookieOptions(accessMaxAge),
    );
  }
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete(AUTH_COOKIE_NAMES.accessToken);
  store.delete(AUTH_COOKIE_NAMES.refreshToken);
  store.delete(AUTH_COOKIE_NAMES.accessTokenExp);
}
