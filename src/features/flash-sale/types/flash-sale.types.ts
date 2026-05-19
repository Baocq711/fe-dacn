import type { PaginationResponse } from '@/features/common/types/api.types';
import type { FlashSaleStatus } from '@/features/common/types/enums';

export type { FlashSaleStatus };

export interface FlashSaleItem {
  flashSaleItemId: string;
  variantId: string;
  flashPrice: number;
  originalPrice: number;
  stockLimit: number;
  soldCount: number;
}

export interface FlashSale {
  flashSaleId: string;
  name: string;
  description?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  status: FlashSaleStatus | string;
  isActive: boolean;
  items: FlashSaleItem[];
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface FlashSaleListResponse {
  flashSales: FlashSale[];
  pagination: PaginationResponse;
}

export interface FlashSaleShortListResponse {
  flashSales: FlashSale[];
}

export interface FlashSaleDetailResponse {
  flashSale: FlashSale | null;
}

export interface CreateFlashSaleItemPayload {
  variantId: string;
  flashPrice?: number;
  stockLimit?: number;
}

export interface CreateFlashSalePayload {
  name: string;
  description?: string;
  startTime: string;
  endTime: string;
  items: CreateFlashSaleItemPayload[];
}

export interface UpdateFlashSaleItemPayload {
  flashSaleItemId?: string;
  variantId: string;
  flashPrice?: number;
  stockLimit?: number;
}

export interface UpdateFlashSalePayload {
  name?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  isActive?: boolean;
  items?: UpdateFlashSaleItemPayload[];
}

export interface ListFlashSalesParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  status?: FlashSaleStatus;
}
