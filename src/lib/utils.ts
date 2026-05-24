import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Chuyển chuỗi ngày YYYY-MM-DD (từ input type="date" / DatePickerInput)
 * sang RFC3339 (start-of-day UTC) để backend Go parse được.
 * Trả về undefined nếu value rỗng. Nếu đã có ký tự 'T' (đã là RFC3339/ISO)
 * thì trả về nguyên trạng.
 */
export function ymdToRFC3339(
  value: string | undefined | null,
): string | undefined {
  if (!value) return undefined;
  if (value.includes('T')) return value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return `${value}T00:00:00Z`;
}
