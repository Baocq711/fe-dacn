import type { Product, Variant } from '@/features/product/types/product.types';

export interface CartItem {
  cartItemId: string;
  cartId: string;
  variantId: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Cart {
  cartId: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartDetail {
  cart: Cart;
  cartItems: CartItem[];
}

export interface AuthCartItem {
  source: 'auth';
  cartItemId: string;
  cartId: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  product: Product;
  variant: Variant;
}

export interface GuestCartItem {
  source: 'guest';
  quantity: number;
  product: Product;
  variant: Variant;
}

export type CartUIItem = AuthCartItem | GuestCartItem;

export interface LocalCartItem {
  quantity: number;
  product: Product;
  variant: Variant;
}

