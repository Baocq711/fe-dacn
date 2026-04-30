// src/features/auth/actions/sign-out.action.ts
'use server';

import { revalidatePath } from 'next/cache';

import {
  AUTH_COOKIE_NAMES,
  AUTH_ENDPOINTS,
  clearSessionCookies,
  readSessionTokens,
} from '@/lib/auth/session';
import { API_URL } from '@/lib/env';

export async function signOutAction() {
  const session = await readSessionTokens();

  try {
    if (session.refreshToken) {
      await fetch(new URL(AUTH_ENDPOINTS.signOut, API_URL), {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Cookie: `${AUTH_COOKIE_NAMES.refreshToken}=${session.refreshToken}`,
        },
        cache: 'no-store',
      });
    }
  } finally {
    await clearSessionCookies();
    revalidatePath('/');
  }
}
