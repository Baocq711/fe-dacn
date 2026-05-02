import { apiRequest } from '@/lib/api/http';
import type {
  Category,
  CategoryListParams,
  CategoryListResponse,
  CreateProductPayload,
  ProductDetailResponse,
  ProductListParams,
  ProductListResponse,
  UpdateProductPayload,
  Variant,
} from '@/features/product/types/product.types';

export async function fetchProducts(
  params: ProductListParams = {},
): Promise<ProductListResponse> {
  return apiRequest<ProductListResponse>('/products', { query: params });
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
