import type { LocalCartItem } from '../types/cart.types';

const CART_STORAGE_KEY = 'cart';

type LocalCartItemWithIdentity = LocalCartItem & {
  productId: string;
  variantId: string;
};

function canUseLocalStorage(): boolean {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  );
}

function getItemProductId(item: LocalCartItem): string | undefined {
  return item.productId || item.product?.productId;
}

function getItemVariantId(item: LocalCartItem): string | undefined {
  return item.variantId || item.variant?.variantId;
}

function getItemKey(item: LocalCartItem): string | null {
  const productId = getItemProductId(item);
  const variantId = getItemVariantId(item);

  if (!productId || !variantId) {
    return null;
  }

  return `${productId}:${variantId}`;
}

function normalizeLocalCartItem(
  item: LocalCartItem,
): LocalCartItemWithIdentity | null {
  const productId = getItemProductId(item);
  const variantId = getItemVariantId(item);

  if (!productId || !variantId) {
    return null;
  }

  return {
    ...item,
    productId,
    variantId,
    quantity: Math.max(1, Number(item.quantity) || 1),
  };
}

function normalizeLocalCartItems(
  items: LocalCartItem[],
): LocalCartItemWithIdentity[] {
  return items.flatMap((item) => {
    const normalized = normalizeLocalCartItem(item);
    return normalized ? [normalized] : [];
  });
}

export function getLocalCart(): LocalCartItemWithIdentity[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return normalizeLocalCartItems(parsed as LocalCartItem[]);
  } catch {
    return [];
  }
}

export function setLocalCart(
  items: LocalCartItem[],
): LocalCartItemWithIdentity[] {
  const normalizedItems = normalizeLocalCartItems(items);

  if (canUseLocalStorage()) {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(normalizedItems),
    );
  }

  return normalizedItems;
}

export function addLocalCartItem(
  item: LocalCartItem,
): LocalCartItemWithIdentity[] {
  const normalizedItem = normalizeLocalCartItem(item);
  if (!normalizedItem) {
    return getLocalCart();
  }

  const items = getLocalCart();
  const targetKey = getItemKey(normalizedItem);

  const existingIndex = items.findIndex(
    (cartItem) => getItemKey(cartItem) === targetKey,
  );

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      quantity: items[existingIndex].quantity + normalizedItem.quantity,
      product: normalizedItem.product ?? items[existingIndex].product,
      variant: normalizedItem.variant ?? items[existingIndex].variant,
    };
  } else {
    items.push(normalizedItem);
  }

  return setLocalCart(items);
}

export function updateLocalCartItem(
  productId: string,
  variantId: string,
  quantity: number,
): LocalCartItemWithIdentity[] {
  if (quantity <= 0) {
    return removeLocalCartItem(productId, variantId);
  }

  const items = getLocalCart().map((item) => {
    if (item.productId === productId && item.variantId === variantId) {
      return {
        ...item,
        quantity,
      };
    }

    return item;
  });

  return setLocalCart(items);
}

export function removeLocalCartItem(
  productId: string,
  variantId: string,
): LocalCartItemWithIdentity[] {
  const items = getLocalCart().filter(
    (item) => !(item.productId === productId && item.variantId === variantId),
  );

  return setLocalCart(items);
}

export function clearLocalCart(): void {
  if (canUseLocalStorage()) {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  }
}

export function getLocalCartCount(): number {
  return getLocalCart().reduce((total, item) => total + item.quantity, 0);
}
