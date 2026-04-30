'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  addToWishlist as apiAdd,
  removeFromWishlist as apiRemove,
  fetchWishlistIds,
  addBulkToWishlist,
} from '../services/wishlist.service';
import {
  getLocalWishlist,
  addLocalWishlist,
  removeLocalWishlist,
  clearLocalWishlist,
} from '../services/wishlist-local';

interface WishlistContextValue {
  /** Set chứa các productId đang có trong wishlist */
  ids: Set<string>;
  /** Tổng số item */
  count: number;
  /** Toggle (thêm/xoá) sản phẩm – optimistic */
  toggle: (productId: string) => void;
  /** Kiểm tra sản phẩm có trong wishlist không */
  has: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  /** Lưu trạng thái auth – detect từ API response, không cần server truyền */
  const isAuthRef = useRef(false);

  // --- Khởi tạo wishlist khi mount ---
  useEffect(() => {
    let cancelled = false;

    async function init() {
      const guest = getLocalWishlist();

      // Thử fetch từ server → nếu null thì chưa login (401)
      const serverIds = await fetchWishlistIds();

      if (serverIds !== null) {
        // Đã đăng nhập
        isAuthRef.current = true;

        // Merge guest wishlist lên server nếu có
        if (guest.length > 0) {
          await addBulkToWishlist(guest);
          clearLocalWishlist();
          // Re-fetch để lấy danh sách đã merge
          const merged = await fetchWishlistIds();
          if (!cancelled) setIds(merged ?? serverIds);
        } else {
          if (!cancelled) setIds(serverIds);
        }
      } else {
        // Guest → đọc từ localStorage
        isAuthRef.current = false;
        if (!cancelled) setIds(new Set(guest));
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  // --- Toggle thêm / xoá ---
  const toggle = useCallback((productId: string) => {
    setIds((prev) => {
      const next = new Set(prev);
      const removing = next.has(productId);

      if (removing) {
        next.delete(productId);
      } else {
        next.add(productId);
      }

      // Gọi API / localStorage bất đồng bộ (optimistic UI)
      if (isAuthRef.current) {
        const action = removing ? apiRemove(productId) : apiAdd(productId);
        action.then((ok) => {
          // Nếu thất bại → revert
          if (!ok) {
            setIds((cur) => {
              const rev = new Set(cur);
              if (removing) rev.add(productId);
              else rev.delete(productId);
              return rev;
            });
          }
        });
      } else {
        if (removing) removeLocalWishlist(productId);
        else addLocalWishlist(productId);
      }

      return next;
    });
  }, []);

  const has = useCallback((productId: string) => ids.has(productId), [ids]);

  const value: WishlistContextValue = {
    ids,
    count: ids.size,
    toggle,
    has,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error(
      'useWishlist phải được sử dụng bên trong <WishlistProvider>',
    );
  }
  return ctx;
}
