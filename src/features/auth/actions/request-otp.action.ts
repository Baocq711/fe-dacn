// src/features/auth/actions/request-otp.action.ts
'use server';

import { createFormAction, fail, ok } from '@/lib/actions/safe-action';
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

    if (!response.ok) {
      throw fail({
        statusCode: response.status,
        message: 'Yêu cầu OTP thất bại',
      });
    }

    return ok('Mã OTP đã được gửi đến email của bạn');
  },
);
