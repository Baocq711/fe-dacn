// src/features/auth/actions/sign-up.action.ts
'use server';

import { revalidatePath } from 'next/cache';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { ApiClientError } from '@/lib/api/errors';
import type { ApiEnvelope } from '@/lib/api/types';
import { AUTH_ENDPOINTS } from '@/lib/auth/session';
import { signUpSchema } from '../schemas/sign-up.schema';
import { API_URL } from '@/lib/env';

export const signUpAction = createFormAction(signUpSchema, async (input) => {
  const response = await fetch(new URL(AUTH_ENDPOINTS.signUp, API_URL), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
    cache: 'no-store',
  });

  const envelope = (await response.json()) as ApiEnvelope<null>;

  if (!response.ok || envelope.error) {
    throw ApiClientError.fromEnvelope(envelope, response.status);
  }

  revalidatePath('/');

  return ok(envelope.message || 'Đăng ký thành công');
});
