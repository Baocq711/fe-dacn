import { apiRequest } from '@/lib/api/http';
import type {
  Promotion,
  PromotionListParams,
  PromotionListResponse,
} from '@/features/product/types/promotion.types';

export async function fetchPromotions(
  params: PromotionListParams = {},
): Promise<PromotionListResponse> {
  return apiRequest<PromotionListResponse>('/promotions', { query: params });
}

export async function fetchActivePromotions(
  productId?: string,
): Promise<Promotion[]> {
  const res = await apiRequest<{ promotions: Promotion[] }>(
    '/promotions/active',
    {
      query: { productId },
    },
  );
  return res.promotions ?? [];
}

export async function createPromotion(
  payload: Partial<Promotion>,
): Promise<Promotion> {
  const res = await apiRequest<{ promotion: Promotion }>('/promotions', {
    method: 'POST',
    body: payload,
  });
  return res.promotion;
}

export async function updatePromotion(
  promotionId: string,
  payload: Partial<Promotion>,
): Promise<Promotion> {
  const res = await apiRequest<{ promotion: Promotion }>(
    `/promotions/id/${promotionId}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  return res.promotion;
}

export async function deletePromotion(promotionId: string): Promise<void> {
  await apiRequest<void>(`/promotions/id/${promotionId}`, { method: 'DELETE' });
}
