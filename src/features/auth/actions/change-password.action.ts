'use server';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { changePasswordSchema } from '@/features/auth/schemas/change-password.schema';
import { AUTH_ENDPOINTS } from '@/lib/auth/session';

export const changePasswordAction = createFormAction(
  changePasswordSchema,
  async (input) => {
    const response = await serverActionApi<null>(AUTH_ENDPOINTS.changePassword, {
      method: 'PUT',
      body: input,
    });

    return ok(response.message || 'Đổi mật khẩu thành công');
  },
);
