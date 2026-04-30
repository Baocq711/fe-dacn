import { clientApi } from '@/lib/api/client';
import type { TagListResponse } from '../types/product.types';

export interface FetchTagsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export async function fetchTags(
  params: FetchTagsParams = {},
): Promise<TagListResponse> {
  const query: Record<string, string | number> = {};

  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search) query.search = params.search;

  const response = await clientApi<TagListResponse>('/api/v1/tags', {
    query,
  });

  return (
    response.data ?? {
      tags: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      },
    }
  );
}
