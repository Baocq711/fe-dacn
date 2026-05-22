'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  addToCart,
  clearCart,
  fetchHydratedCart,
  removeFromCart,
  updateCartItem,
} from '@/features/cart/services/cart.service';
import type { CartUIItem } from '@/features/cart/types/cart.types';
import type { Product, Variant } from '@/features/product/types/product.types';

export type CartContextValue = {
  cartId: string | null;
  items: CartUIItem[];
  count: number;
  loading: boolean;
  reload: () => Promise<void>;
  /** Selected cart item keys in UI (productId-variantId) */
  selectedKeys: string[];
  toggleSelected: (key: string) => void;
  setSelectedKeys: (keys: string[]) => void;
  clearSelection: () => void;
  addItem: (
    productId: string,
    variantId: string,
    quantity: number,
    product?: Product,
    variant?: Variant,
  ) => Promise<void>;
  updateQuantity: (
    cartItemIdOrProductId: string,
    variantIdOrQuantity: string | number,
    quantity?: number,
  ) => Promise<void>;
  removeItem: (
    cartItemIdOrProductId: string,
    variantId?: string,
  ) => Promise<void>;
  clearAllItems: () => Promise<void>;
  resetCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

function findByProductAndVariant(
  items: CartUIItem[],
  productId: string,
  variantId?: string,
): CartUIItem | undefined {
  return items.find(
    (item) =>
      item.product.productId === productId &&
      (!variantId || item.variant.variantId === variantId),
  );
}

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartId, setCartId] = useState<string | null>(null);
  const [items, setItems] = useState<CartUIItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKeysSet, setSelectedKeysSet] = useState<Set<string>>(
    new Set(),
  );

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const cartDetail = await fetchHydratedCart();
      setCartId(cartDetail?.cart?.cartId ?? null);
      setItems(cartDetail?.items ?? []);
    } catch {
      setCartId(null);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // keep selection in sync when items change
  useEffect(() => {
    setSelectedKeysSet((prev) => {
      const valid = new Set(
        items.map((it) => `${it.product.productId}-${it.variant.variantId}`),
      );
      const next = new Set<string>();
      for (const k of prev) if (valid.has(k)) next.add(k);
      return next;
    });
  }, [items]);

  const addItem = useCallback(
    async (
      _productId: string,
      variantId: string,
      quantity: number,
      product?: Product,
      variant?: Variant,
    ) => {
      const cartItem = await addToCart({ variantId, quantity });

      if (cartItem.cartId) {
        setCartId(cartItem.cartId);
      }

      if (product && variant) {
        setItems((prev) => {
          const existing = prev.find(
            (item) => item.variant.variantId === variant.variantId,
          );

          if (existing) {
            return prev.map((item) =>
              item.variant.variantId === variant.variantId
                ? {
                    ...item,
                    cartItemId: cartItem.cartItemId || item.cartItemId,
                    cartId: cartItem.cartId || item.cartId,
                    quantity: item.quantity + quantity,
                  }
                : item,
            );
          }

          return [
            ...prev,
            {
              cartItemId: cartItem.cartItemId,
              cartId: cartItem.cartId,
              product,
              variant,
              quantity,
            },
          ];
        });
      }

      await reload();
    },
    [reload],
  );

  const updateQuantity = useCallback(
    async (
      cartItemIdOrProductId: string,
      variantIdOrQuantity: string | number,
      quantity?: number,
    ) => {
      const isLegacySignature = typeof variantIdOrQuantity === 'string';
      const target = isLegacySignature
        ? findByProductAndVariant(
            items,
            cartItemIdOrProductId,
            variantIdOrQuantity,
          )
        : items.find((item) => item.cartItemId === cartItemIdOrProductId);
      const nextQuantity = isLegacySignature ? quantity : variantIdOrQuantity;

      if (!target || typeof nextQuantity !== 'number') {
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.cartItemId === target.cartItemId
            ? { ...item, quantity: nextQuantity }
            : item,
        ),
      );

      try {
        await updateCartItem(target.cartItemId, nextQuantity);
      } catch (error) {
        await reload();
        throw error;
      }
    },
    [items, reload],
  );

  const removeItem = useCallback(
    async (cartItemIdOrProductId: string, variantId?: string) => {
      const target = variantId
        ? findByProductAndVariant(items, cartItemIdOrProductId, variantId)
        : items.find((item) => item.cartItemId === cartItemIdOrProductId);

      if (!target) {
        return;
      }

      setItems((prev) =>
        prev.filter((item) => item.cartItemId !== target.cartItemId),
      );

      try {
        await removeFromCart(target.cartItemId);
      } catch (error) {
        await reload();
        throw error;
      }
    },
    [items, reload],
  );

  const clearAllItems = useCallback(async () => {
    const previous = items;
    setItems([]);

    try {
      await clearCart();
    } catch (error) {
      setItems(previous);
      throw error;
    }
  }, [items]);

  const resetCart = useCallback(() => {
    setCartId(null);
    setItems([]);
    setSelectedKeysSet(new Set());
  }, []);

  const toggleSelected = useCallback((key: string) => {
    setSelectedKeysSet((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const setSelectedKeys = useCallback((keys: string[]) => {
    setSelectedKeysSet(new Set(keys));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedKeysSet(new Set());
  }, []);

  const count = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cartId,
      items,
      count,
      loading,
      reload,
      selectedKeys: Array.from(selectedKeysSet),
      toggleSelected,
      setSelectedKeys,
      clearSelection,
      addItem,
      updateQuantity,
      removeItem,
      clearAllItems,
      resetCart,
    }),
    [
      addItem,
      cartId,
      clearSelection,
      clearAllItems,
      count,
      items,
      loading,
      reload,
      removeItem,
      resetCart,
      selectedKeysSet,
      setSelectedKeys,
      toggleSelected,
      updateQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
