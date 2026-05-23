// src/features/auth/actions/sign-in.action.ts
'use server';

import { revalidatePath } from 'next/cache';

import { createFormAction, ok, fail } from '@/lib/actions/safe-action';
import { signInWithGateway } from '@/lib/auth/server-auth-api';
import { getOptionalSessionUser } from '@/lib/auth/session-user';
import type { UserProfile } from '@/features/user/services/user.service';
import { signInSchema } from '../schemas/sign-in.schema';

export const signInAction = createFormAction(signInSchema, async (input) => {
  const response = await signInWithGateway(input);

  if (!response.data?.accessTokenExpiresAt) {
    return fail({
      message: 'Gateway không trả accessTokenExpiresAt',
      statusCode: 500,
    });
  }

  const profile = await getOptionalSessionUser<UserProfile>();
  const roleCode = profile?.role?.code ?? null;

  revalidatePath('/');

  return ok(response.message || 'Đăng nhập thành công', { roleCode });
});
