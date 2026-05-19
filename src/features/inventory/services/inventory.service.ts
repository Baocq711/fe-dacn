import { apiRequest } from '@/lib/api/http';
import type { PaginationQuery } from '@/features/common/types/api.types';
import type {
  CheckStockPayload,
  CheckStockResponse,
  DeductStockPayload,
  GetStockInfoResponse,
  GetStockMovementsResponse,
  ListLowStockVariantsResponse,
  ReleaseStockPayload,
  ReserveStockPayload,
  ReturnStockPayload,
  SetAllowPreOrderPayload,
  SetLowStockThresholdPayload,
  StockInfo,
  UpdateStockPayload,
} from '@/features/inventory/types/inventory.types';

export async function checkStock(
  payload: CheckStockPayload,
): Promise<CheckStockResponse> {
  return apiRequest<CheckStockResponse>('/inventory/check-stock', {
    method: 'POST',
    body: payload,
  });
}

export async function getStockInfo(
  variantId: string,
): Promise<StockInfo | null> {
  const res = await apiRequest<GetStockInfoResponse>(
    `/inventory/variants/${variantId}/stock`,
  );
  return res.stockInfo ?? null;
}

export async function updateStock(
  variantId: string,
  payload: UpdateStockPayload,
): Promise<StockInfo | null> {
  const res = await apiRequest<GetStockInfoResponse>(
    `/inventory/management/variants/${variantId}/stock`,
    { method: 'PATCH', body: payload },
  );
  return res.stockInfo ?? null;
}

export async function setLowStockThreshold(
  variantId: string,
  payload: SetLowStockThresholdPayload,
): Promise<StockInfo | null> {
  const res = await apiRequest<GetStockInfoResponse>(
    `/inventory/management/variants/${variantId}/low-stock-threshold`,
    { method: 'PATCH', body: payload },
  );
  return res.stockInfo ?? null;
}

export async function setAllowPreOrder(
  variantId: string,
  payload: SetAllowPreOrderPayload,
): Promise<StockInfo | null> {
  const res = await apiRequest<GetStockInfoResponse>(
    `/inventory/management/variants/${variantId}/allow-pre-order`,
    { method: 'PATCH', body: payload },
  );
  return res.stockInfo ?? null;
}

export async function listLowStockVariants(
  params: PaginationQuery = {},
): Promise<ListLowStockVariantsResponse> {
  return apiRequest<ListLowStockVariantsResponse>(
    '/inventory/management/low-stock-variants',
    { query: params },
  );
}

export async function getStockMovements(
  variantId: string,
  params: PaginationQuery = {},
): Promise<GetStockMovementsResponse> {
  return apiRequest<GetStockMovementsResponse>(
    `/inventory/management/variants/${variantId}/movements`,
    { query: params },
  );
}

export async function reserveStock(payload: ReserveStockPayload): Promise<void> {
  await apiRequest<void>('/inventory/management/reserve', {
    method: 'POST',
    body: payload,
  });
}

export async function releaseStock(payload: ReleaseStockPayload): Promise<void> {
  await apiRequest<void>('/inventory/management/release', {
    method: 'POST',
    body: payload,
  });
}

export async function deductStock(payload: DeductStockPayload): Promise<void> {
  await apiRequest<void>('/inventory/management/deduct', {
    method: 'POST',
    body: payload,
  });
}

export async function returnStock(payload: ReturnStockPayload): Promise<void> {
  await apiRequest<void>('/inventory/management/return', {
    method: 'POST',
    body: payload,
  });
}
