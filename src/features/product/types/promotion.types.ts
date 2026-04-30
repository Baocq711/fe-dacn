import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Promotion {
  promotionId: string;
  name: string;
  description?: string | null;
  discountType: 'percentage' | 'fixed_amount' | string;
  discountValue: number;
  targetType: 'product' | 'order' | 'category' | string;
  couponCode?: string | null;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromotionListResponse {
  promotions: Promotion[];
  pagination: PaginationResponse;
}

export interface PromotionListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  isActive?: boolean;
  targetType?: string;
}
