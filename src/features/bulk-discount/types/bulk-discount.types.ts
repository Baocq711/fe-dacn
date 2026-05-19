import type { PaginationResponse } from '@/features/common/types/api.types';
import type { BulkDiscountType } from '@/features/common/types/enums';

export interface BulkDiscountTier {
  bulkDiscountTierId: string;
  productId?: string | null;
  categoryId?: string | null;
  minQuantity: number;
  discountType: BulkDiscountType;
  discountValue: number;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface BulkDiscountTierListResponse {
  bulkDiscountTiers: BulkDiscountTier[];
  pagination: PaginationResponse;
}

export interface BulkDiscountTierShortListResponse {
  bulkDiscountTiers: BulkDiscountTier[];
}

export interface BulkDiscountTierDetailResponse {
  bulkDiscountTier: BulkDiscountTier | null;
}

export interface CreateBulkDiscountTierPayload {
  productId?: string;
  categoryId?: string;
  minQuantity: number;
  discountType: BulkDiscountType;
  discountValue: number;
}

export interface UpdateBulkDiscountTierPayload {
  minQuantity?: number;
  discountValue?: number;
  isActive?: boolean;
}

export interface ListBulkDiscountTiersParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  productId?: string;
  categoryId?: string;
}
