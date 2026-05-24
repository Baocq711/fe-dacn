import type { PaginationResponse } from '@/features/common/types/api.types';
import type {
  PromotionDiscountType,
  PromotionTargetType,
} from '@/features/common/types/enums';

export interface Promotion {
  promotionId: string;
  name: string;
  description?: string | null;
  discountType: PromotionDiscountType;
  discountValue: number;
  targetType: PromotionTargetType;
  couponCode?: string | null;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  /** Backend doc viết "usegeCount" (sai chính tả). FE bám sát tên field doc. */
  usegeCount?: number;
  perUserLimit?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  isActive?: boolean;
  productIds?: string[];
  categoryIds?: string[];
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface PromotionListResponse {
  promotions: Promotion[];
  pagination: PaginationResponse;
}

export interface PromotionDetailResponse {
  promotion: Promotion | null;
}

export interface ActivePromotionsResponse {
  promotions: Promotion[];
}

export interface ValidatePromotionItem {
  productId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
}

export interface ValidatePromotionPayload {
  couponCode?: string;
  promotionId?: string;
  userId: string;
  items: ValidatePromotionItem[];
}

export interface ValidatePromotionResponse {
  valid: boolean;
  promotionId?: string;
  discountAmount?: number;
  message?: string;
}

export interface PromotionUsage {
  usageId: string;
  promotionId: string;
  userId: string;
  orderId: string;
  discountAmount: number;
  createdAt?: string | null;
}

export interface PromotionUsageStats {
  totalUses: number;
  totalDiscount: number;
  recentUsages: PromotionUsage[];
}

export interface CreatePromotionPayload {
  name: string;
  description?: string;
  discountType: PromotionDiscountType;
  discountValue: number;
  targetType: PromotionTargetType;
  couponCode?: string;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  perUserLimit?: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  productIds?: string[];
  categoryIds?: string[];
}

export interface UpdatePromotionPayload {
  name?: string;
  description?: string;
  discountValue?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  perUserLimit?: number;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  productIds?: string[];
  categoryIds?: string[];
}

export interface PromotionListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  isActive?: boolean;
  targetType?: PromotionTargetType;
}
