import { apiRequest } from '@/lib/api/http';
import type {
  ActivePromotionsResponse,
  CreatePromotionPayload,
  Promotion,
  PromotionDetailResponse,
  PromotionListParams,
  PromotionListResponse,
  PromotionUsageStats,
  UpdatePromotionPayload,
  ValidatePromotionPayload,
  ValidatePromotionResponse,
} from '@/features/product/types/promotion.types';

export async function fetchPromotions(
  params: PromotionListParams = {},
): Promise<PromotionListResponse> {
  return apiRequest<PromotionListResponse>('/promotions', { query: params });
}

export async function fetchActivePromotions(
  productId?: string,
): Promise<Promotion[]> {
  const res = await apiRequest<ActivePromotionsResponse>('/promotions/active', {
    query: { productId },
  });
  return res.promotions ?? [];
}

export async function getPromotionById(
  promotionId: string,
): Promise<Promotion | null> {
  try {
    const res = await apiRequest<PromotionDetailResponse>(
      `/promotions/id/${promotionId}`,
    );
    return res.promotion ?? null;
  } catch {
    return null;
  }
}

export async function validatePromotion(
  payload: ValidatePromotionPayload,
): Promise<ValidatePromotionResponse> {
  return apiRequest<ValidatePromotionResponse>('/promotions/validate', {
    method: 'POST',
    body: payload,
  });
}

export async function getPromotionUsageStats(
  promotionId: string,
): Promise<PromotionUsageStats> {
  return apiRequest<PromotionUsageStats>(
    `/promotions/id/${promotionId}/usage-stats`,
  );
}

export async function createPromotion(
  payload: CreatePromotionPayload,
): Promise<Promotion | null> {
  const res = await apiRequest<PromotionDetailResponse>('/promotions', {
    method: 'POST',
    body: payload,
  });
  return res.promotion ?? null;
}

export async function updatePromotion(
  promotionId: string,
  payload: UpdatePromotionPayload,
): Promise<Promotion | null> {
  const res = await apiRequest<PromotionDetailResponse>(
    `/promotions/id/${promotionId}`,
    { method: 'PATCH', body: payload },
  );
  return res.promotion ?? null;
}

export async function deletePromotion(promotionId: string): Promise<void> {
  await apiRequest<void>(`/promotions/id/${promotionId}`, { method: 'DELETE' });
}
