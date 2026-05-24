'use server';

import { revalidatePath } from 'next/cache';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { ymdToRFC3339 } from '@/lib/utils';
import { updateProfileSchema } from '../schemas/update-profile.schema';
import type { UserProfile } from '../types/user.types';

interface UpdateUserResponse {
  user: UserProfile;
}

export const updateProfileAction = createFormAction(
  updateProfileSchema,
  async (input) => {
    const body: Record<string, string> = {};
    if (input.name) body.name = input.name;
    if (input.phone) body.phone = input.phone;
    if (input.dateOfBirth) {
      const rfc = ymdToRFC3339(input.dateOfBirth);
      if (rfc) body.dateOfBirth = rfc;
    }
    if (input.gender) body.gender = input.gender;

    const response = await serverActionApi<UpdateUserResponse>(
      '/api/v1/users/me',
      {
        method: 'PATCH',
        body,
      },
    );

    revalidatePath('/account');

    return ok(
      response.message || 'Cập nhật thông tin thành công',
      response.data?.user,
    );
  },
);
