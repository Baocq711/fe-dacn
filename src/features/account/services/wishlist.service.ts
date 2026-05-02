import { apiRequest } from '@/lib/api/http';
import type {
  WishlistListResponse,
  WishlistProductDetailResponse,
} from '@/features/account/types/wishlist.types';

function normalizeProductIds(productIds: string | string[]): string[] {
  return Array.isArray(productIds) ? productIds : [productIds];
}

export async function fetchWishlist(
  page = 1,
  limit = 12,
): Promise<WishlistListResponse> {
  return apiRequest<WishlistListResponse>('/wishlist', {
    query: { page, limit, orderBy: 'created_at' },
  });
}

export async function addWishlist(productIds: string[]): Promise<void> {
  await apiRequest<void>('/wishlist', {
    method: 'POST',
    body: { productIds },
  });
}

export async function removeWishlist(productIds: string[]): Promise<void> {
  await apiRequest<void>('/wishlist', {
    method: 'DELETE',
    body: { productIds },
  });
}

export async function addToWishlist(
  productIds: string | string[],
): Promise<boolean> {
  try {
    await addWishlist(normalizeProductIds(productIds));
    return true;
  } catch {
    return false;
  }
}

export async function removeFromWishlist(
  productIds: string | string[],
): Promise<boolean> {
  try {
    await removeWishlist(normalizeProductIds(productIds));
    return true;
  } catch {
    return false;
  }
}

export async function fetchProductById(
  productId: string,
): Promise<WishlistProductDetailResponse | null> {
  try {
    return await apiRequest<WishlistProductDetailResponse>(
      `/products/id/${productId}`,
    );
  } catch {
    return null;
  }
}
