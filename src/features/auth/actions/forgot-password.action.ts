// src/features/auth/actions/forgot-password.action.ts
'use server';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { forgotPasswordWithGateway } from '@/lib/auth/server-auth-api';
import { forgotPasswordSchema } from '../schemas/forgot-password.schema';

export const forgotPasswordAction = createFormAction(
  forgotPasswordSchema,
  async (input) => {
    const response = await forgotPasswordWithGateway(input);

    return ok(response.message || 'Email đặt lại mật khẩu đã được gửi');
  },
);
