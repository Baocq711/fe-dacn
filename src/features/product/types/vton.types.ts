export type ClothType = 'upper' | 'lower' | 'overall';

export type QualityPreset = 'fast' | 'balanced' | 'quality';

export const QUALITY_PRESET_STEPS: Record<QualityPreset, number> = {
  fast: 15,
  balanced: 30,
  quality: 60,
};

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
  clothType?: ClothType;
  numInferenceSteps?: number;
}

export interface VirtualTryOnResponse {
  resultImageUrl: string;
  processingTime: number;
}
