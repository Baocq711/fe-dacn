import { clientApi } from '@/lib/api/client';
import type { CategoryListResponse } from '../types/product.types';

export interface FetchCategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
}

export async function fetchCategories(
  params: FetchCategoriesParams = {},
): Promise<CategoryListResponse> {
  const query: Record<string, string | number> = {};

  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search) query.search = params.search;

  const response = await clientApi<CategoryListResponse>('/api/v1/categories', {
    query,
  });

  return (
    response.data ?? {
      categories: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      },
    }
  );
}
