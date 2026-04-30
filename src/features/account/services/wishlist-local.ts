const STORAGE_KEY = 'guest_wishlist';

function read(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === 'string');
  } catch {
    return [];
  }
}

function write(ids: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function getLocalWishlist(): string[] {
  return read();
}

export function addLocalWishlist(productId: string): void {
  const ids = read();
  if (!ids.includes(productId)) {
    ids.push(productId);
    write(ids);
  }
}

export function removeLocalWishlist(productId: string): void {
  const ids = read().filter((id) => id !== productId);
  write(ids);
}

export function clearLocalWishlist(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getLocalWishlistCount(): number {
  return read().length;
}
