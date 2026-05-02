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
  addWishlist,
  fetchWishlist,
  removeWishlist,
} from '@/features/account/services/wishlist.service';

type WishlistContextValue = {
  ids: Set<string>;
  loading: boolean;
  has: (productId: string) => boolean;
  isInWishlist: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  reload: () => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined,
);

export const WishlistProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchWishlist(1, 100);
      setIds(new Set((res.items ?? []).map((item) => item.productId)));
    } catch {
      setIds(new Set());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const toggle = useCallback(async (productId: string) => {
    let shouldAdd = false;

    setIds((prev) => {
      const next = new Set(prev);
      shouldAdd = !next.has(productId);

      if (shouldAdd) {
        next.add(productId);
      } else {
        next.delete(productId);
      }

      return next;
    });

    try {
      if (shouldAdd) {
        await addWishlist([productId]);
      } else {
        await removeWishlist([productId]);
      }
    } catch (error) {
      setIds((prev) => {
        const next = new Set(prev);
        if (shouldAdd) {
          next.delete(productId);
        } else {
          next.add(productId);
        }
        return next;
      });
      throw error;
    }
  }, []);

  const has = useCallback((productId: string) => ids.has(productId), [ids]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      loading,
      has,
      isInWishlist: has,
      toggle,
      reload,
    }),
    [ids, loading, has, reload, toggle],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }

  return context;
}
