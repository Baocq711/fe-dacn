import { clientApi } from '@/lib/api/client';
import { apiRequest } from '@/lib/api/http';
import type {
  Tag,
  TagDetailResponse,
  TagListResponse,
} from '../types/product.types';

export interface FetchTagsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateTagPayload {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface UpdateTagPayload {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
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

export async function listTags(
  params: FetchTagsParams = {},
): Promise<TagListResponse> {
  return apiRequest<TagListResponse>('/tags', { query: params });
}

export async function getTag(tagId: string): Promise<Tag | null> {
  try {
    const res = await apiRequest<TagDetailResponse>(`/tags/id/${tagId}`);
    return res.tag ?? null;
  } catch {
    return null;
  }
}

export async function createTag(
  payload: CreateTagPayload,
): Promise<Tag | null> {
  const res = await apiRequest<TagDetailResponse>('/tags', {
    method: 'POST',
    body: payload,
  });
  return res.tag ?? null;
}

export async function updateTag(
  tagId: string,
  payload: UpdateTagPayload,
): Promise<Tag | null> {
  const res = await apiRequest<TagDetailResponse>(`/tags/id/${tagId}`, {
    method: 'PATCH',
    body: payload,
  });
  return res.tag ?? null;
}

export async function deleteTag(tagId: string): Promise<void> {
  return apiRequest<void>(`/tags/id/${tagId}`, { method: 'DELETE' });
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  try {
    const res = await apiRequest<TagDetailResponse>(`/tags/slug/${slug}`);
    return res.tag ?? null;
  } catch {
    return null;
  }
}

export async function listTagsByProductId(productId: string): Promise<Tag[]> {
  try {
    const res = await apiRequest<{ tags: Tag[] }>(
      `/products/id/${productId}/tags`,
    );
    return res.tags ?? [];
  } catch {
    return [];
  }
}

export async function addProductTag(
  productId: string,
  tagId: string,
): Promise<void> {
  await apiRequest<void>(`/products/id/${productId}/tags/id/${tagId}`, {
    method: 'PUT',
  });
}

export async function removeProductTag(
  productId: string,
  tagId: string,
): Promise<void> {
  await apiRequest<void>(`/products/id/${productId}/tags/id/${tagId}`, {
    method: 'DELETE',
  });
}
