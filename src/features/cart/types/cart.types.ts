import type { Product, Variant } from '@/features/product/types/product.types';
import type { PaginationResponse } from '@/features/common/types/api.types';
import type { CartStatus } from '@/features/common/types/enums';

export interface CartResponse {
  cartId: string;
  userId?: string;
  name?: string;
  status?: CartStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItemResponse {
  cartItemId: string;
  cartId?: string;
  productId?: string;
  variantId: string;
  quantity: number;
  product?: Product;
  variant?: Variant;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartDetailResponse extends Partial<CartResponse> {
  cart?: CartResponse;
  items?: CartItemResponse[];
  cartItems?: CartItemResponse[];
}

export interface HydratedCartDetail {
  cart: CartResponse | null;
  cartItems: CartItemResponse[];
  items: CartUIItem[];
}

export interface CartUIItem {
  cartItemId: string;
  cartId?: string;
  product: Product;
  variant: Variant;
  quantity: number;
}

export interface GetCartResponse {
  cartDetail: CartDetailResponse | null;
}

export interface GetAllCartsResponse {
  carts: CartDetailResponse[];
  pagination: PaginationResponse;
}

export interface LocalCartItem {
  productId: string;
  variantId: string;
  quantity: number;
  product?: Product;
  variant?: Variant;
}
