import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Category {
  categoryId: string;
  name: string;
  slug: string;
  path?: string;
  level?: number;
  parentId?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface Tag {
  tagId: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Variant {
  variantId: string;
  productId?: string;
  sku?: string;
  name: string;
  price: number;
  images: string[];
  attributes?: Record<string, string>;
  stock?: number;
  lowStockThreshold?: number;
  allowPreOrder?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  productId: string;
  name: string;
  slug: string;
  description?: string | null;
  basePrice: number;
  attributes?: Record<string, string>;
  categoryId?: string | null;
  images: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  products: Product[];
  pagination: PaginationResponse;
}

export interface ProductDetailResponse {
  product: Product;
  variants?: Variant[];
  category?: Category | null;
  tags?: Tag[];
}

export interface TagListResponse {
  tags: Tag[];
  pagination: PaginationResponse;
}

export interface TagDetailResponse {
  tag: Tag;
}

export interface CategoryListResponse {
  categories: Category[];
  pagination: PaginationResponse;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  order?: 0 | 1;
  orderBy?: string;
  categoryId?: string;
  categorySlug?: string;
}

export interface CategoryListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  orderBy?: string;
}

export interface AutocompleteSuggestion {
  productId: string;
  name: string;
  slug: string;
  basePrice: number;
  images?: string[];
}

export type ProductSearchOrderBy = 'relevance' | 'price' | 'newest';

export interface ProductSearchParams {
  page?: number;
  limit?: number;
  search?: string;
  orderBy?: ProductSearchOrderBy;
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  tagIds?: string[];
  minRating?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
}

export interface CreateVariantStandalonePayload {
  productId: string;
  sku: string;
  name: string;
  price: number;
  images?: string[];
  attributes?: Record<string, string>;
  stock: number;
  lowStockThreshold: number;
  allowPreOrder: boolean;
}

export interface CreateProductPayload {
  name: string;
  description?: string;
  basePrice: number;
  attributes?: Record<string, string>;
  categoryId?: string;
  variants?: Array<{
    sku: string;
    name: string;
    price: number;
    images?: string[];
    attributes?: Record<string, string>;
    stock?: number;
    lowStockThreshold?: number;
    allowPreOrder?: boolean;
  }>;
  images?: string[];
}

export type UpdateProductPayload = Partial<CreateProductPayload> & {
  isActive?: boolean;
};
