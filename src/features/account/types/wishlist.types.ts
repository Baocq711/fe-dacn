export interface WishlistItem {
  wishlistId: string;
  productId: string;
  createdAt: string;
}

export interface WishlistPagination {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface WishlistResponse {
  items: WishlistItem[];
  pagination: WishlistPagination;
}

export interface WishlistProduct {
  productId: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  images: string[];
  isActive: boolean;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetailResponse {
  product: WishlistProduct;
  variants?: {
    variantId: string;
    productId: string;
    sku: string;
    name: string;
    price: number;
    images: string[];
  }[];
}
