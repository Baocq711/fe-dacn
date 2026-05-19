import { apiRequest } from '@/lib/api/http';
import type {
  BulkDiscountTier,
  BulkDiscountTierDetailResponse,
  BulkDiscountTierListResponse,
  BulkDiscountTierShortListResponse,
  CreateBulkDiscountTierPayload,
  ListBulkDiscountTiersParams,
  UpdateBulkDiscountTierPayload,
} from '@/features/bulk-discount/types/bulk-discount.types';

export async function getBulkDiscountTiersForProduct(
  productId: string,
): Promise<BulkDiscountTier[]> {
  try {
    const res = await apiRequest<BulkDiscountTierShortListResponse>(
      `/products/id/${productId}/bulk-discounts`,
    );
    return res.bulkDiscountTiers ?? [];
  } catch {
    return [];
  }
}

export async function listBulkDiscountTiers(
  params: ListBulkDiscountTiersParams = {},
): Promise<BulkDiscountTierListResponse> {
  return apiRequest<BulkDiscountTierListResponse>('/bulk-discounts', {
    query: params,
  });
}

export async function getBulkDiscountTierById(
  bulkDiscountTierId: string,
): Promise<BulkDiscountTier | null> {
  const res = await apiRequest<BulkDiscountTierDetailResponse>(
    `/bulk-discounts/id/${bulkDiscountTierId}`,
  );
  return res.bulkDiscountTier ?? null;
}

export async function createBulkDiscountTier(
  payload: CreateBulkDiscountTierPayload,
): Promise<BulkDiscountTier | null> {
  const res = await apiRequest<BulkDiscountTierDetailResponse>(
    '/bulk-discounts',
    { method: 'POST', body: payload },
  );
  return res.bulkDiscountTier ?? null;
}

export async function updateBulkDiscountTier(
  bulkDiscountTierId: string,
  payload: UpdateBulkDiscountTierPayload,
): Promise<BulkDiscountTier | null> {
  const res = await apiRequest<BulkDiscountTierDetailResponse>(
    `/bulk-discounts/id/${bulkDiscountTierId}`,
    { method: 'PATCH', body: payload },
  );
  return res.bulkDiscountTier ?? null;
}

export async function deleteBulkDiscountTier(
  bulkDiscountTierId: string,
): Promise<void> {
  await apiRequest<void>(`/bulk-discounts/id/${bulkDiscountTierId}`, {
    method: 'DELETE',
  });
}
