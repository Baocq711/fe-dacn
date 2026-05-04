'use server';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { changePasswordSchema } from '../schemas/change-password.schema';

export const changePasswordAction = createFormAction(
  changePasswordSchema,
  async (input) => {
    await serverActionApi('/api/v1/auth/change-password', {
      method: 'PUT',
      body: {
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        confirmPassword: input.confirmPassword,
      },
    });

    return ok('Đổi mật khẩu thành công');
  },
);
