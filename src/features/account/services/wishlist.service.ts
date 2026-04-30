import { clientApi } from '@/lib/api/client';
import type {
  ProductDetailResponse,
  WishlistResponse,
} from '../types/wishlist.types';

export async function fetchWishlist(
  page: number = 1,
  limit: number = 8,
): Promise<WishlistResponse> {
  const response = await clientApi<WishlistResponse>(
    `/api/v1/wishlist?page=${page}&limit=${limit}`,
  );
  return (
    response.data ?? {
      items: [],
      pagination: {
        currentPage: 1,
        pageSize: limit,
        totalItems: 0,
        totalPages: 0,
      },
    }
  );
}

/**
 * Lấy toàn bộ productIds trong wishlist (dùng cho context init).
 * Trả về Set<string> nếu đã đăng nhập, hoặc null nếu chưa (401).
 */
export async function fetchWishlistIds(): Promise<Set<string> | null> {
  try {
    const response = await clientApi<WishlistResponse>(
      '/api/v1/wishlist?limit=9999',
    );
    const items = response.data?.items ?? [];
    return new Set(items.map((item) => item.productId));
  } catch {
    return null;
  }
}

export async function fetchProductById(
  productId: string,
): Promise<ProductDetailResponse | null> {
  try {
    const response = await clientApi<ProductDetailResponse>(
      `/api/v1/products/${productId}`,
    );
    return response.data ?? null;
  } catch {
    return null;
  }
}

/** Thêm sản phẩm vào danh sách yêu thích (idempotent, hỗ trợ batch) */
export async function addToWishlist(productId: string): Promise<boolean> {
  try {
    await clientApi('/api/v1/wishlist', {
      method: 'POST',
      body: { productIds: [productId] },
    });
    return true;
  } catch {
    return false;
  }
}

/** Thêm nhiều sản phẩm vào wishlist cùng lúc (dùng khi merge guest → server). */
export async function addBulkToWishlist(productIds: string[]): Promise<void> {
  if (productIds.length === 0) return;
  try {
    await clientApi('/api/v1/wishlist', {
      method: 'POST',
      body: { productIds },
    });
  } catch {
    // silent fail
  }
}

export async function removeFromWishlist(productId: string): Promise<boolean> {
  try {
    await clientApi('/api/v1/wishlist', {
      method: 'DELETE',
      body: { productIds: [productId] },
    });
    return true;
  } catch {
    return false;
  }
}

export async function removeBulkFromWishlist(
  productIds: string[],
): Promise<void> {
  if (productIds.length === 0) return;
  try {
    await clientApi('/api/v1/wishlist', {
      method: 'DELETE',
      body: { productIds },
    });
  } catch {
    // silent fail
  }
}
