export interface Product {
  productId: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  attributes: Record<string, string>;
  isActive: boolean;
  categoryId: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Variant {
  variantId: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  images: string[];
  attributes: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  categoryId: string;
  name: string;
  slug: string;
  path: string;
  level: number;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  tagId: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ProductListResponse {
  products: Product[];
  pagination: Pagination;
}

export interface ProductDetailResponse {
  product: Product;
  variants: Variant[];
  category: Category;
  tags: Tag[];
}

export interface CategoryListResponse {
  categories: Category[];
  pagination: Pagination;
}

export interface TagListResponse {
  tags: Tag[];
  pagination: Pagination;
}
