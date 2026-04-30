import type { PaginationResponse } from '@/features/common/types/api.types';

export interface WishlistItem {
  wishlistId: string;
  userId?: string;
  productId: string;
  createdAt?: string;
}

export interface WishlistPagination extends PaginationResponse {}

export interface WishlistListResponse {
  items: WishlistItem[];
  pagination: WishlistPagination;
}

export interface WishlistProduct {
  productId: string;
  name: string;
  slug: string;
  description?: string | null;
  basePrice: number;
  images?: string[];
}

export interface WishlistProductDetailResponse {
  product: WishlistProduct;
}

