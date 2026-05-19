import { apiRequest } from '@/lib/api/http';
import type {
  DeleteImagesPayload,
  ImageFolder,
  UploadImagesResponse,
  UploadedImage,
} from '@/features/image/types/image.types';

export async function uploadImages(
  files: File[],
  folder: ImageFolder,
): Promise<UploadedImage[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  formData.append('folder', folder);
  const res = await apiRequest<UploadImagesResponse>('/images', {
    method: 'POST',
    body: formData,
  });
  return res.images ?? [];
}

export async function deleteImages(objectKeys: string[]): Promise<void> {
  const payload: DeleteImagesPayload = { objectKeys };
  await apiRequest<void>('/images', { method: 'DELETE', body: payload });
}
