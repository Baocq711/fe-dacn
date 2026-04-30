import { clientApi } from '@/lib/api/client';
import type { ReviewListResponse, ReviewStats } from '../types/review.types';

export interface FetchReviewsParams {
  page?: number;
  limit?: number;
  order?: number;
}

export async function fetchReviewsByProduct(
  productId: string,
  params: FetchReviewsParams = {},
): Promise<ReviewListResponse> {
  try {
    const query: Record<string, string | number> = {};

    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;
    if (params.order !== undefined) query.order = params.order;

    const response = await clientApi<ReviewListResponse>(
      `/api/v1/products/${productId}/reviews`,
      { query },
    );

    return (
      response.data ?? {
        reviews: [],
        pagination: {
          currentPage: 1,
          pageSize: 10,
          totalItems: 0,
          totalPages: 0,
        },
      }
    );
  } catch {
    return {
      reviews: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      },
    };
  }
}

export async function fetchReviewStats(
  productId: string,
): Promise<ReviewStats | null> {
  try {
    const response = await clientApi<ReviewStats>(
      `/api/v1/products/${productId}/reviews/stats`,
    );
    return response.data ?? null;
  } catch {
    return null;
  }
}
