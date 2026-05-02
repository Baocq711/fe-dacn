import { apiRequest } from '@/lib/api/http';
import type {
  Review,
  ReviewListParams,
  ReviewListResponse,
  ReviewStats,
} from '@/features/product/types/review.types';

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
    return res.review;
  } catch {
    return null;
  }
}

export async function moderateReview(
  reviewId: string,
  payload: { isApproved: boolean; moderationReason?: string },
): Promise<Review> {
  const res = await apiRequest<{ review: Review }>(
    `/reviews/id/${reviewId}/moderation`,
    {
      method: 'PATCH',
      body: payload,
    },
  );

  return res.review;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await apiRequest<void>(`/reviews/id/${reviewId}`, { method: 'DELETE' });
}
