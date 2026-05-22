import { apiRequest } from '@/lib/api/http';
import type {
  Review,
  ReviewListParams,
  ReviewListResponse,
  ReviewStats,
} from '@/features/product/types/review.types';

export interface CreateReviewPayload {
  orderId: string;
  rating: number;
  comment?: string;
  images?: string[];
}

export interface ModerateReviewPayload {
  approved: boolean;
  reason?: string;
}

export async function createReview(
  productId: string,
  payload: CreateReviewPayload,
): Promise<Review | null> {
  const res = await apiRequest<{ review: Review }>(
    `/products/id/${productId}/reviews`,
    { method: 'POST', body: payload },
  );
  return res.review ?? null;
}

export async function fetchReviewsByProduct(
  productId: string,
  params: Omit<ReviewListParams, 'productId' | 'userId' | 'isApproved'> = {},
): Promise<ReviewListResponse> {
  return apiRequest<ReviewListResponse>(`/products/id/${productId}/reviews`, {
    query: params,
  });
}

export async function fetchReviewStats(
  productId: string,
): Promise<ReviewStats> {
  return apiRequest<ReviewStats>(`/products/id/${productId}/reviews/stats`);
}

export async function fetchReviews(
  params: ReviewListParams = {},
): Promise<ReviewListResponse> {
  return apiRequest<ReviewListResponse>('/reviews', { query: params });
}

export async function fetchReviewById(
  reviewId: string,
): Promise<Review | null> {
  try {
    const res = await apiRequest<{ review: Review }>(`/reviews/id/${reviewId}`);
    return res.review ?? null;
  } catch {
    return null;
  }
}

export async function deleteMyReview(reviewId: string): Promise<void> {
  await apiRequest<void>(`/reviews/id/${reviewId}/my`, { method: 'DELETE' });
}

export async function moderateReview(
  reviewId: string,
  payload: ModerateReviewPayload,
): Promise<Review | null> {
  const res = await apiRequest<{ review: Review }>(
    `/reviews/id/${reviewId}/moderation`,
    { method: 'PATCH', body: payload },
  );
  return res.review ?? null;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await apiRequest<void>(`/reviews/id/${reviewId}`, { method: 'DELETE' });
}
