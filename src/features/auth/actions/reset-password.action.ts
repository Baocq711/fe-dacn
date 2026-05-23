// src/features/auth/actions/reset-password.action.ts
'use server';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { resetPasswordWithGateway } from '@/lib/auth/server-auth-api';
import { resetPasswordSchema } from '../schemas/reset-password.schema';

export const resetPasswordAction = createFormAction(
  resetPasswordSchema,
  async ({ email, otp, newPassword, confirmPassword }) => {
    const response = await resetPasswordWithGateway({
      email,
      otp,
      newPassword,
      confirmPassword,
    });

    return ok(response.message || 'Mật khẩu đã được đặt lại thành công');
  },
);
