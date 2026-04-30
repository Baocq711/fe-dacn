// src/features/auth/actions/request-otp.action.ts
'use server';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { ApiClientError } from '@/lib/api/errors';
import type { ApiEnvelope } from '@/lib/api/types';
import { requestOtpSchema } from '../schemas/request-otp.schema';
import { API_URL } from '@/lib/env';

export const requestOtpAction = createFormAction(
  requestOtpSchema,
  async (input) => {
    const response = await fetch(new URL('/api/v1/auth/sign-up/otp', API_URL), {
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

    return ok(envelope.message || 'Mã OTP đã được gửi đến email của bạn');
  },
);
