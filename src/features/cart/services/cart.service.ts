import { apiRequest } from '@/lib/api/http';
import {
  fetchProductById,
  fetchVariantById,
} from '@/features/product/services/product.service';
import type { Product, Variant } from '@/features/product/types/product.types';
import type {
  CartDetailResponse,
  CartItemResponse,
  CartResponse,
  CartUIItem,
  GetAllCartsResponse,
  GetCartResponse,
  HydratedCartDetail,
} from '@/features/cart/types/cart.types';

export function getCartRecord(
  cartDetail: CartDetailResponse | null,
): CartResponse | null {
  if (!cartDetail) {
    return null;
  }

  if (cartDetail.cart) {
    return cartDetail.cart;
  }

  if (!cartDetail.cartId) {
    return null;
  }

  return {
    cartId: cartDetail.cartId,
    userId: cartDetail.userId,
    name: cartDetail.name,
    status: cartDetail.status,
    createdAt: cartDetail.createdAt,
    updatedAt: cartDetail.updatedAt,
  };
}

export function getCartItemRecords(
  cartDetail: CartDetailResponse | null,
): CartItemResponse[] {
  return cartDetail?.cartItems ?? cartDetail?.items ?? [];
}

function createFallbackProduct(
  item: CartItemResponse,
  variant: Variant,
): Product {
  const productId = variant.productId ?? item.productId ?? variant.variantId;

  return {
    productId,
    name: variant.name || 'Sản phẩm',
    slug: productId,
    description: null,
    basePrice: variant.price ?? 0,
    images: variant.images ?? [],
  };
}

async function resolveVariant(item: CartItemResponse): Promise<Variant | null> {
  if (item.variant) {
    return item.variant;
  }

  if (!item.variantId) {
    return null;
  }

  return fetchVariantById(item.variantId);
}

async function resolveProduct(
  item: CartItemResponse,
  variant: Variant,
): Promise<Product> {
  if (item.product) {
    return item.product;
  }

  const productId = variant.productId ?? item.productId;

  if (!productId) {
    return createFallbackProduct(item, variant);
  }

  const productDetail = await fetchProductById(productId);
  return productDetail?.product ?? createFallbackProduct(item, variant);
}

async function hydrateCartItem(
  item: CartItemResponse,
): Promise<CartUIItem | null> {
  const variant = await resolveVariant(item);

  if (!variant) {
    return null;
  }

  const product = await resolveProduct(item, variant);

  return {
    cartItemId: item.cartItemId,
    cartId: item.cartId,
    product,
    variant,
    quantity: item.quantity,
  };
}

export async function hydrateCartDetail(
  cartDetail: CartDetailResponse | null,
): Promise<HydratedCartDetail | null> {
  if (!cartDetail) {
    return null;
  }

  const cart = getCartRecord(cartDetail);
  if (cart?.status === 'checked_out') {
    return null;
  }

  const cartItems = getCartItemRecords(cartDetail);
  const hydratedItems = await Promise.all(cartItems.map(hydrateCartItem));

  return {
    cart,
    cartItems,
    items: hydratedItems.filter((item): item is CartUIItem => Boolean(item)),
  };
}

export async function fetchCart(): Promise<CartDetailResponse | null> {
  const res = await apiRequest<GetCartResponse>('/cart');
  return res.cartDetail ?? null;
}

export async function fetchHydratedCart(): Promise<HydratedCartDetail | null> {
  const cartDetail = await fetchCart();
  return hydrateCartDetail(cartDetail);
}

export async function fetchCartById(
  cartId: string,
): Promise<CartDetailResponse | null> {
  const res = await apiRequest<GetCartResponse>(`/carts/id/${cartId}`);
  return res.cartDetail ?? null;
}

export async function fetchHydratedCartById(
  cartId: string,
): Promise<HydratedCartDetail | null> {
  const cartDetail = await fetchCartById(cartId);
  return hydrateCartDetail(cartDetail);
}

export async function fetchAllCarts(
  params: {
    page?: number;
    limit?: number;
    order?: 0 | 1;
    orderBy?: string;
    search?: string;
  } = {},
): Promise<GetAllCartsResponse> {
  return apiRequest<GetAllCartsResponse>('/carts/management', {
    query: params,
  });
}

export async function addToCart(payload: {
  variantId: string;
  quantity: number;
}): Promise<CartItemResponse> {
  const res = await apiRequest<{ cartItem: CartItemResponse }>('/cart/items', {
    method: 'POST',
    body: payload,
  });
  return res.cartItem;
}

export async function addToCartById(
  cartId: string,
  payload: { variantId: string; quantity: number },
): Promise<CartItemResponse> {
  const res = await apiRequest<{ cartItem: CartItemResponse }>(
    `/carts/id/${cartId}/items`,
    {
      method: 'POST',
      body: payload,
    },
  );
  return res.cartItem;
}

export async function updateCartItem(
  cartItemId: string,
  quantity: number,
): Promise<CartItemResponse> {
  const res = await apiRequest<{ cartItem: CartItemResponse }>(
    `/cart/items/${cartItemId}`,
    {
      method: 'PATCH',
      body: { quantity },
    },
  );
  return res.cartItem;
}

export async function removeFromCart(cartItemId: string): Promise<void> {
  await apiRequest<void>(`/cart/items/${cartItemId}`, { method: 'DELETE' });
}

export async function clearCart(): Promise<void> {
  await apiRequest<void>('/cart', { method: 'DELETE' });
}

export async function clearCartById(cartId: string): Promise<void> {
  await apiRequest<void>(`/carts/id/${cartId}`, { method: 'DELETE' });
}
