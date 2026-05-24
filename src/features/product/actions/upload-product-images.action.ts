'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import type { UploadImagesResponse } from '@/features/product/types/vton.types';

export async function uploadProductImagesAction(
  formData: FormData,
  folder: 'products' | 'variants' = 'products',
): Promise<ActionState<string[]>> {
  try {
    const uploadData = new FormData();
    uploadData.append('folder', folder);

    const files = formData.getAll('files');
    for (const file of files) {
      uploadData.append('files', file);
    }

    const response = await serverActionApi<UploadImagesResponse>(
      '/api/v1/images',
      { method: 'POST', body: uploadData },
    );

    const urls = response.data?.images?.map((img) => img.url) ?? [];
    if (urls.length === 0) {
      return fail({ message: 'Không lấy được URL ảnh sau khi upload' });
    }

    return ok('Upload ảnh thành công', urls);
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Upload ảnh thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
