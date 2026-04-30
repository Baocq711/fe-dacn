import type { Pagination } from './product.types';

export interface Review {
  reviewId: string;
  productId: string;
  userId: string;
  orderId: string;
  rating: number;
  comment: string;
  images: string[];
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewListResponse {
  reviews: Review[];
  pagination: Pagination;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
}
