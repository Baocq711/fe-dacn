import { clientApi } from '@/lib/api/client';
import type {
  ProductDetailResponse,
  ProductListResponse,
} from '../types/product.types';

export interface FetchProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  orderBy?: string;
  order?: number;
  categoryId?: string;
  categorySlug?: string;
}

export async function fetchProducts(
  params: FetchProductsParams = {},
): Promise<ProductListResponse> {
  const query: Record<string, string | number> = {};

  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search) query.search = params.search;
  if (params.orderBy) query.orderBy = params.orderBy;
  if (params.order !== undefined) query.order = params.order;
  if (params.categoryId) query.categoryId = params.categoryId;
  if (params.categorySlug) query.categorySlug = params.categorySlug;

  const response = await clientApi<ProductListResponse>('/api/v1/products', {
    query,
  });

  return (
    response.data ?? {
      products: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      },
    }
  );
}

export async function fetchProductBySlug(
  slug: string,
): Promise<ProductDetailResponse | null> {
  try {
    const response = await clientApi<ProductDetailResponse>(
      `/api/v1/products/slug/${slug}`,
    );
    return response.data ?? null;
  } catch {
    return null;
  }
}
