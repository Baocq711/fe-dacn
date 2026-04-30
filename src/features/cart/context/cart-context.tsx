'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type {
  CartItem,
  CartUIItem,
  AuthCartItem,
  GuestCartItem,
} from '../types/cart.types';
import type { Product, Variant } from '@/features/product/types/product.types';
import {
  fetchCarts,
  addCartItem as apiAddCartItem,
  updateCartItemQuantity as apiUpdateQuantity,
  removeCartItem as apiRemoveItem,
  clearCart as apiClearCart,
} from '../services/cart.service';
import {
  getLocalCart,
  addLocalCartItem,
  updateLocalCartItem,
  removeLocalCartItem,
  clearLocalCart,
} from '../services/cart-local';
import { clientApi } from '@/lib/api/client';
import type { ProductDetailResponse } from '@/features/product/types/product.types';
import { toast } from 'sonner';

interface CartContextValue {
  items: CartUIItem[];
  count: number;
  cartId: string | null;
  loading: boolean;
  addItem: (
    productId: string,
    variantId: string,
    quantity: number,
    product: Product,
    variant: Variant,
  ) => Promise<void>;
  updateQuantity: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearAllItems: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function findItem(items: CartUIItem[], productId: string, variantId: string) {
  return items.find(
    (i) =>
      i.product.productId === productId && i.variant.variantId === variantId,
  );
}

function matchesItem(i: CartUIItem, productId: string, variantId: string) {
  return i.product.productId === productId && i.variant.variantId === variantId;
}

async function fetchProductById(
  productId: string,
): Promise<ProductDetailResponse | null> {
  try {
    const res = await clientApi<ProductDetailResponse>(
      `/api/v1/products/${productId}`,
    );
    return res.data ?? null;
  } catch {
    return null;
  }
}

async function fetchVariantById(variantId: string): Promise<Variant | null> {
  try {
    const res = await clientApi<{ variant: Variant }>(
      `/api/v1/variants/${variantId}`,
    );
    return res.data?.variant ?? null;
  } catch {
    return null;
  }
}

async function enrichCartItems(cartItems: CartItem[]): Promise<AuthCartItem[]> {
  // Bước 1: Fetch tất cả variant để lấy productId (vì CartItem không còn productId)
  const uniqueVariantIds = [...new Set(cartItems.map((i) => i.variantId))];
  const variantMap = new Map<string, Variant>();

  await Promise.all(
    uniqueVariantIds.map(async (vid) => {
      const variant = await fetchVariantById(vid);
      if (variant) variantMap.set(vid, variant);
    }),
  );

  // Bước 2: Fetch tất cả product từ productId lấy được qua variant
  const uniqueProductIds = [
    ...new Set([...variantMap.values()].map((v) => v.productId)),
  ];
  const productMap = new Map<string, Product>();

  await Promise.all(
    uniqueProductIds.map(async (pid) => {
      const detail = await fetchProductById(pid);
      if (detail) productMap.set(pid, detail.product);
    }),
  );

  // Bước 3: Map cart items thành AuthCartItem
  return cartItems
    .map((item) => {
      const variant = variantMap.get(item.variantId);
      if (!variant) return null;
      const product = productMap.get(variant.productId);
      if (!product) return null;
      const { variantId: _, ...rest } = item;
      return {
        source: 'auth' as const,
        ...rest,
        product,
        variant,
      };
    })
    .filter((i): i is AuthCartItem => i !== null);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartUIItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isAuthRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const guestItems = getLocalCart();
      const carts = await fetchCarts();

      if (carts !== null) {
        isAuthRef.current = true;

        const cart = carts[0];
        if (cart) {
          setCartId(cart.cart.cartId);

          if (guestItems.length > 0) {
            await Promise.all(
              guestItems.map((g) =>
                apiAddCartItem({
                  cartId: cart.cart.cartId,
                  variantId: g.variant.variantId,
                  quantity: g.quantity,
                }),
              ),
            );
            clearLocalCart();
            const updated = await fetchCarts();
            const updatedCart = updated?.[0];
            if (updatedCart && !cancelled) {
              const enriched = await enrichCartItems(updatedCart.cartItems);
              setItems(enriched);
            }
          } else {
            if (!cancelled) {
              const enriched = await enrichCartItems(cart.cartItems);
              setItems(enriched);
            }
          }
        } else if (guestItems.length > 0) {
          // Auth user chưa có cart, nhưng có guest items → merge lên server
          const first = guestItems[0];
          const firstResult = await apiAddCartItem({
            variantId: first.variant.variantId,
            quantity: first.quantity,
          });

          if (firstResult) {
            const newCartId = firstResult.cartId;
            // Thêm các item còn lại dùng cartId vừa tạo
            if (guestItems.length > 1) {
              await Promise.all(
                guestItems.slice(1).map((g) =>
                  apiAddCartItem({
                    cartId: newCartId,
                    variantId: g.variant.variantId,
                    quantity: g.quantity,
                  }),
                ),
              );
            }
            clearLocalCart();

            if (!cancelled) {
              setCartId(newCartId);
              const updated = await fetchCarts();
              const updatedCart = updated?.[0];
              if (updatedCart) {
                const enriched = await enrichCartItems(updatedCart.cartItems);
                setItems(enriched);
              }
            }
          }
        }
      } else {
        isAuthRef.current = false;
        const enriched: GuestCartItem[] = guestItems.map((g) => ({
          source: 'guest' as const,
          quantity: g.quantity,
          product: g.product,
          variant: g.variant,
        }));
        if (!cancelled) setItems(enriched);
      }

      if (!cancelled) setLoading(false);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const addingRef = useRef(false);

  const addItem = useCallback(
    async (
      productId: string,
      variantId: string,
      quantity: number,
      product: Product,
      variant: Variant,
    ) => {
      if (isAuthRef.current) {
        // Chờ nếu đang có request addItem khác tạo cart (tránh race condition tạo 2 cart)
        if (addingRef.current) return;
        addingRef.current = true;
        try {
          const result = await apiAddCartItem({
            cartId: cartId ?? undefined,
            variantId,
            quantity,
          });
          if (result) {
            // Cập nhật cartId nếu chưa có (backend auto-create cart)
            if (!cartId) {
              setCartId(result.cartId);
            }
            const { variantId: _, ...cartItemData } = result;
            setItems((prev) => {
              const existing = findItem(prev, productId, variantId);
              if (existing) {
                return prev.map((i) =>
                  matchesItem(i, productId, variantId)
                    ? ({
                        source: 'auth' as const,
                        ...cartItemData,
                        product: i.product,
                        variant: i.variant,
                      } satisfies AuthCartItem)
                    : i,
                );
              }
              return [
                ...prev,
                {
                  source: 'auth' as const,
                  ...cartItemData,
                  product,
                  variant,
                } satisfies AuthCartItem,
              ];
            });
          } else {
            toast.error('Không thể thêm vào giỏ hàng');
          }
        } finally {
          addingRef.current = false;
        }
      } else {
        addLocalCartItem({ quantity, product, variant });
        setItems((prev) => {
          const existing = findItem(prev, productId, variantId);
          if (existing) {
            return prev.map((i) =>
              matchesItem(i, productId, variantId)
                ? { ...i, quantity: i.quantity + quantity }
                : i,
            );
          }
          return [
            ...prev,
            {
              source: 'guest' as const,
              quantity,
              product,
              variant,
            },
          ];
        });
      }
    },
    [cartId],
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity < 1) return;

      const old = findItem(items, productId, variantId);
      if (!old) return;
      const prevQuantity = old.quantity;

      setItems((prev) =>
        prev.map((i) =>
          matchesItem(i, productId, variantId) ? { ...i, quantity } : i,
        ),
      );

      if (isAuthRef.current && old.source === 'auth') {
        apiUpdateQuantity(old.cartItemId, quantity).then((result) => {
          if (!result) {
            toast.error('Không thể cập nhật số lượng');
            setItems((cur) =>
              cur.map((i) =>
                matchesItem(i, productId, variantId)
                  ? { ...i, quantity: prevQuantity }
                  : i,
              ),
            );
          }
        });
      } else {
        updateLocalCartItem(productId, variantId, quantity);
      }
    },
    [items],
  );

  const removeItem = useCallback(
    (productId: string, variantId: string) => {
      const removed = findItem(items, productId, variantId);
      if (!removed) return;

      setItems((prev) =>
        prev.filter((i) => !matchesItem(i, productId, variantId)),
      );

      if (isAuthRef.current && removed.source === 'auth') {
        apiRemoveItem(removed.cartItemId).then((ok) => {
          if (!ok) {
            toast.error('Không thể xóa sản phẩm');
            setItems((cur) => [...cur, removed]);
          }
        });
      } else {
        removeLocalCartItem(productId, variantId);
      }
    },
    [items],
  );

  const clearAllItems = useCallback(async () => {
    if (isAuthRef.current && cartId) {
      await apiClearCart(cartId);
    } else {
      clearLocalCart();
    }
    setItems([]);
  }, [cartId]);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  const value: CartContextValue = {
    items,
    count,
    cartId,
    loading,
    addItem,
    updateQuantity,
    removeItem,
    clearAllItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart phải được sử dụng bên trong <CartProvider>');
  }
  return ctx;
}
