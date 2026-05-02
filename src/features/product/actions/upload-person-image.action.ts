'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import { personImageSchema } from '@/features/product/schemas/vton.schema';
import type { UploadImagesResponse } from '@/features/product/types/vton.types';

interface UploadPersonImageResult {
  url: string;
}

export async function uploadPersonImageAction(
  _prevState: ActionState<UploadPersonImageResult>,
  formData: FormData,
): Promise<ActionState<UploadPersonImageResult>> {
  const file = formData.get('personImage');

  const parsed = personImageSchema.safeParse({ personImage: file });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'File không hợp lệ';
    return fail({ message: firstError, statusCode: 422 });
  }

  try {
    const uploadData = new FormData();
    uploadData.append('folder', 'products');
    uploadData.append('files', parsed.data.personImage);

    const response = await serverActionApi<UploadImagesResponse>(
      '/api/v1/images',
      {
        method: 'POST',
        body: uploadData,
      },
    );

    const url = response.data?.images?.[0]?.url;
    if (!url) {
      return fail({ message: 'Không lấy được URL ảnh', statusCode: 500 });
    }

    return ok('Upload ảnh thành công', { url });
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Upload ảnh thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
