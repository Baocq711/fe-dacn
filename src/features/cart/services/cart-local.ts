import type { LocalCartItem } from '../types/cart.types';

const STORAGE_KEY = 'guest_cart';

function read(): LocalCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LocalCartItem[];
  } catch {
    return [];
  }
}

function write(items: LocalCartItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getLocalCart(): LocalCartItem[] {
  return read();
}

export function addLocalCartItem(item: LocalCartItem): void {
  const items = read();
  const idx = items.findIndex(
    (i) =>
      i.product.productId === item.product.productId &&
      i.variant.variantId === item.variant.variantId,
  );
  if (idx >= 0) {
    items[idx].quantity += item.quantity;
  } else {
    items.push(item);
  }
  write(items);
}

export function updateLocalCartItem(
  productId: string,
  variantId: string,
  quantity: number,
): void {
  const items = read();
  const idx = items.findIndex(
    (i) =>
      i.product.productId === productId && i.variant.variantId === variantId,
  );
  if (idx >= 0) {
    items[idx].quantity = quantity;
    write(items);
  }
}

export function removeLocalCartItem(
  productId: string,
  variantId: string,
): void {
  const items = read().filter(
    (i) =>
      !(i.product.productId === productId && i.variant.variantId === variantId),
  );
  write(items);
}

export function clearLocalCart(): void {
  localStorage.removeItem(STORAGE_KEY);
}
