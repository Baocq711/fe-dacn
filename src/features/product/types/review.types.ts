import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Review {
  reviewId: string;
  productId: string;
  userId: string;
  orderId?: string;
  rating: number;
  comment?: string | null;
  images?: string[];
  isApproved?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
}

export interface ReviewListResponse {
  reviews: Review[];
  pagination: PaginationResponse;
}

export interface ReviewListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  orderBy?: string;
  productId?: string;
  userId?: string;
  isApproved?: boolean;
  rating?: number;
}
