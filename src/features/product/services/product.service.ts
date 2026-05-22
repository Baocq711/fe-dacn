import { apiRequest } from '@/lib/api/http';
import type {
  AutocompleteSuggestion,
  Category,
  CategoryListParams,
  CategoryListResponse,
  CreateProductPayload,
  CreateVariantStandalonePayload,
  ProductDetailResponse,
  ProductListParams,
  ProductListResponse,
  ProductSearchParams,
  UpdateProductPayload,
  Variant,
} from '@/features/product/types/product.types';

export async function fetchProducts(
  params: ProductListParams = {},
): Promise<ProductListResponse> {
  return apiRequest<ProductListResponse>('/products', { query: params });
}

export async function searchProducts(
  params: ProductSearchParams = {},
): Promise<ProductListResponse> {
  return apiRequest<ProductListResponse>('/products/search', { query: params });
}

export async function autocompleteProducts(
  prefix: string,
  limit?: number,
): Promise<AutocompleteSuggestion[]> {
  try {
    const res = await apiRequest<{ suggestions: AutocompleteSuggestion[] }>(
      '/products/autocomplete',
      { query: { prefix, limit } },
    );
    return res.suggestions ?? [];
  } catch {
    return [];
  }
}

export async function fetchProductById(
  productId: string,
): Promise<ProductDetailResponse | null> {
  try {
    return await apiRequest<ProductDetailResponse>(`/products/id/${productId}`);
  } catch {
    return null;
  }
}

export async function fetchProductBySlug(
  slug: string,
): Promise<ProductDetailResponse | null> {
  try {
    return await apiRequest<ProductDetailResponse>(`/products/slug/${slug}`);
  } catch {
    return null;
  }
}

export async function fetchVariantById(
  variantId: string,
): Promise<Variant | null> {
  try {
    const res = await apiRequest<{ variant: Variant }>(
      `/variants/id/${variantId}`,
    );
    return res.variant ?? null;
  } catch {
    return null;
  }
}

export async function fetchVariantBySku(sku: string): Promise<Variant | null> {
  try {
    const res = await apiRequest<{ variant: Variant }>(`/variants/sku/${sku}`);
    return res.variant ?? null;
  } catch {
    return null;
  }
}

export async function createProduct(
  payload: CreateProductPayload,
): Promise<ProductDetailResponse> {
  return apiRequest<ProductDetailResponse>('/products', {
    method: 'POST',
    body: payload,
  });
}

export async function updateProduct(
  productId: string,
  payload: UpdateProductPayload,
): Promise<ProductDetailResponse> {
  return apiRequest<ProductDetailResponse>(`/products/id/${productId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export async function deleteProduct(productId: string): Promise<void> {
  await apiRequest<void>(`/products/id/${productId}`, { method: 'DELETE' });
}

export async function fetchCategories(
  params: CategoryListParams = {},
): Promise<CategoryListResponse> {
  return apiRequest<CategoryListResponse>('/categories', { query: params });
}

export async function fetchCategoryById(
  categoryId: string,
): Promise<Category | null> {
  try {
    const res = await apiRequest<{ category: Category }>(
      `/categories/id/${categoryId}`,
    );
    return res.category;
  } catch {
    return null;
  }
}

export async function fetchCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  try {
    const res = await apiRequest<{ category: Category }>(
      `/categories/slug/${slug}`,
    );
    return res.category;
  } catch {
    return null;
  }
}

export async function createCategory(payload: {
  name: string;
  slug?: string;
  parentId?: string;
}): Promise<Category> {
  const res = await apiRequest<{ category: Category }>('/categories', {
    method: 'POST',
    body: payload,
  });
  return res.category;
}

export async function updateCategory(
  categoryId: string,
  payload: {
    name?: string;
    slug?: string;
    parentId?: string;
    isActive?: boolean;
  },
): Promise<Category> {
  const res = await apiRequest<{ category: Category }>(
    `/categories/id/${categoryId}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  return res.category;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await apiRequest<void>(`/categories/id/${categoryId}`, { method: 'DELETE' });
}

// ─── Variant operations ───────────────────────────────────────────────────────

export interface VariantListResponse {
  variants: Variant[];
}

export interface CreateVariantPayload {
  sku: string;
  name: string;
  price: number;
  images?: string[];
  attributes?: Record<string, string>;
  stock?: number;
  lowStockThreshold?: number;
  allowPreOrder?: boolean;
}

export async function fetchVariantsByProductId(
  productId: string,
): Promise<Variant[]> {
  try {
    const res = await apiRequest<VariantListResponse>(
      `/products/id/${productId}/variants`,
    );
    return res.variants ?? [];
  } catch {
    return [];
  }
}

export async function createVariant(
  productId: string,
  payload: CreateVariantPayload,
): Promise<Variant> {
  const res = await apiRequest<{ variant: Variant }>(
    `/products/id/${productId}/variants`,
    { method: 'POST', body: payload },
  );
  return res.variant;
}

export async function updateVariant(
  variantId: string,
  payload: Partial<CreateVariantPayload> & { isActive?: boolean },
): Promise<Variant> {
  const res = await apiRequest<{ variant: Variant }>(
    `/variants/id/${variantId}`,
    { method: 'PATCH', body: payload },
  );
  return res.variant;
}

export async function deleteVariant(variantId: string): Promise<void> {
  await apiRequest<void>(`/variants/id/${variantId}`, { method: 'DELETE' });
}

export async function createVariantStandalone(
  payload: CreateVariantStandalonePayload,
): Promise<Variant> {
  const res = await apiRequest<{ variant: Variant }>('/variants', {
    method: 'POST',
    body: payload,
  });
  return res.variant;
}
