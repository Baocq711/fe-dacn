import { clientApi } from '@/lib/api/client';
import { apiRequest } from '@/lib/api/http';
import type { Category, CategoryListResponse } from '../types/product.types';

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

export interface CategoryPayload {
  name: string;
  slug?: string;
  parentId?: string | null;
  isActive?: boolean;
}

export async function createCategory(
  payload: CategoryPayload,
): Promise<Category> {
  const response = await apiRequest<Category>('/categories', {
    method: 'POST',
    body: payload,
  });
  return response.data!;
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>,
): Promise<Category> {
  const response = await apiRequest<Category>(`/categories/id/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data!;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiRequest(`/categories/id/${id}`, { method: 'DELETE' });
}
