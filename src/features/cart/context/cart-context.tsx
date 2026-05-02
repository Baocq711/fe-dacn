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
      addItem,
      updateQuantity,
      removeItem,
      clearAllItems,
    }),
    [
      addItem,
      cartId,
      clearAllItems,
      count,
      items,
      loading,
      reload,
      removeItem,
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
