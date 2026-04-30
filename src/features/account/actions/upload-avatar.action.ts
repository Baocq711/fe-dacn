'use server';

import { revalidatePath } from 'next/cache';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import { uploadAvatarSchema } from '../schemas/upload-avatar.schema';

interface UploadAvatarResponse {
  avatarUrl: string;
}

export async function uploadAvatarAction(
  _prevState: ActionState<UploadAvatarResponse>,
  formData: FormData,
): Promise<ActionState<UploadAvatarResponse>> {
  const file = formData.get('avatar');

  const parsed = uploadAvatarSchema.safeParse({ avatar: file });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'File không hợp lệ';
    return fail({ message: firstError, statusCode: 422 });
  }

  try {
    const uploadData = new FormData();
    uploadData.append('avatar', parsed.data.avatar);

    const response = await serverActionApi<UploadAvatarResponse>(
      '/api/v1/users/avatar',
      {
        method: 'PUT',
        body: uploadData,
      },
    );

    revalidatePath('/account');

    return ok(response.message || 'Upload avatar thành công', response.data);
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Upload avatar thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
