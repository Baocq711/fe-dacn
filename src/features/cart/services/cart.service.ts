import { clientApi } from '@/lib/api/client';
import type { CartDetail, CartItem } from '../types/cart.types';

interface CartsResponse {
  carts: CartDetail[];
}

interface CartDetailResponse {
  cartDetail: CartDetail;
}

interface CartItemResponse {
  cartItem: CartItem;
}

export async function fetchCarts(): Promise<CartDetail[] | null> {
  try {
    const res = await clientApi<CartsResponse>('/api/v1/carts');
    return res.data?.carts ?? [];
  } catch {
    return null;
  }
}

export async function fetchCartById(
  cartId: string,
): Promise<CartDetail | null> {
  try {
    const res = await clientApi<CartDetailResponse>(`/api/v1/carts/${cartId}`);
    return res.data?.cartDetail ?? null;
  } catch {
    return null;
  }
}

export async function addCartItem(body: {
  cartId?: string;
  variantId: string;
  quantity: number;
}): Promise<CartItem | null> {
  try {
    const { cartId, ...rest } = body;
    const payload = cartId ? body : rest;
    const res = await clientApi<CartItemResponse>('/api/v1/carts/items', {
      method: 'POST',
      body: payload,
    });
    return res.data?.cartItem ?? null;
  } catch {
    return null;
  }
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number,
): Promise<CartItem | null> {
  try {
    const res = await clientApi<CartItemResponse>(
      `/api/v1/carts/items/${cartItemId}`,
      {
        method: 'PUT',
        body: { quantity },
      },
    );
    return res.data?.cartItem ?? null;
  } catch {
    return null;
  }
}

export async function removeCartItem(cartItemId: string): Promise<boolean> {
  try {
    await clientApi(`/api/v1/carts/items/${cartItemId}`, {
      method: 'DELETE',
    });
    return true;
  } catch {
    return false;
  }
}

export async function clearCart(cartId: string): Promise<boolean> {
  try {
    await clientApi(`/api/v1/carts/${cartId}`, {
      method: 'DELETE',
    });
    return true;
  } catch {
    return false;
  }
}

