import type { ImageFolder } from '@/features/common/types/enums';

export type { ImageFolder };

export interface UploadedImage {
  url: string;
  objectKey: string;
}

export interface UploadImagesResponse {
  images: UploadedImage[];
}

export interface DeleteImagesPayload {
  objectKeys: string[];
}
