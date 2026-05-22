export interface UploadedImage {
  url: string;
  objectKey: string;
}

export interface UploadImagesResponse {
  images: UploadedImage[];
}

export interface VirtualTryOnRequest {
  personImageUrl: string;
  clothImageUrl: string;
  garmentDescription: string;
  isChecked?: boolean;
  isCheckedCrop?: boolean;
  denoiseSteps?: number;
  seed?: number;
}

export interface VirtualTryOnResponse {
  resultImageUrl: string;
  processingTime: number;
}
