import type { PaginationResponse } from '@/features/common/types/api.types';

export interface CheckStockItem {
  variantId: string;
  quantity: number;
}

export interface CheckStockPayload {
  items: CheckStockItem[];
}

export interface CheckStockResultItem {
  variantId: string;
  available: boolean;
  stock: number;
  reservedStock: number;
  allowPreOrder: boolean;
}

export interface CheckStockResponse {
  allAvailable: boolean;
  items: CheckStockResultItem[];
}

export interface StockInfo {
  variantId: string;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  allowPreOrder: boolean;
  isLowStock: boolean;
}

export interface GetStockInfoResponse {
  stockInfo: StockInfo | null;
}

export interface UpdateStockPayload {
  stock?: number;
  note?: string;
}

export interface SetLowStockThresholdPayload {
  threshold?: number;
}

export interface SetAllowPreOrderPayload {
  allowPreOrder?: boolean;
}

export interface LowStockVariant {
  variantId: string;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  allowPreOrder: boolean;
  isLowStock: boolean;
  /** Backend không trả về name/sku/productName cho endpoint low-stock — phải resolve qua variant detail. */
  name?: string;
  sku?: string;
  productId?: string;
  productName?: string;
}

export interface ListLowStockVariantsResponse {
  items: LowStockVariant[];
  pagination: PaginationResponse;
}

export interface StockMovement {
  movementId: string;
  variantId: string;
  type: string;
  delta: number;
  stockBefore: number;
  stockAfter: number;
  reservedStockBefore: number;
  reservedStockAfter: number;
  orderId?: string | null;
  note?: string | null;
  createdAt?: string | null;
}

export interface GetStockMovementsResponse {
  movements: StockMovement[];
  pagination: PaginationResponse;
}

export interface ReserveStockItem {
  variantId: string;
  quantity: number;
}

export interface ReserveStockPayload {
  orderId: string;
  items: ReserveStockItem[];
}

export type ReleaseStockPayload = ReserveStockPayload;
export type DeductStockPayload = ReserveStockPayload;

export interface ReturnStockPayload extends ReserveStockPayload {
  note?: string;
}
