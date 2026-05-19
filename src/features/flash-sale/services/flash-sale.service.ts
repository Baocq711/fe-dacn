import { apiRequest } from '@/lib/api/http';
import type {
  CreateFlashSalePayload,
  FlashSale,
  FlashSaleDetailResponse,
  FlashSaleListResponse,
  FlashSaleShortListResponse,
  ListFlashSalesParams,
  UpdateFlashSalePayload,
} from '@/features/flash-sale/types/flash-sale.types';

export async function getActiveFlashSales(): Promise<FlashSale[]> {
  const res = await apiRequest<FlashSaleShortListResponse>(
    '/flash-sales/active',
  );
  return res.flashSales ?? [];
}

export async function listFlashSales(
  params: ListFlashSalesParams = {},
): Promise<FlashSaleListResponse> {
  return apiRequest<FlashSaleListResponse>('/flash-sales', { query: params });
}

export async function getFlashSaleById(
  flashSaleId: string,
): Promise<FlashSale | null> {
  const res = await apiRequest<FlashSaleDetailResponse>(
    `/flash-sales/id/${flashSaleId}`,
  );
  return res.flashSale ?? null;
}

export async function createFlashSale(
  payload: CreateFlashSalePayload,
): Promise<FlashSale | null> {
  const res = await apiRequest<FlashSaleDetailResponse>('/flash-sales', {
    method: 'POST',
    body: payload,
  });
  return res.flashSale ?? null;
}

export async function updateFlashSale(
  flashSaleId: string,
  payload: UpdateFlashSalePayload,
): Promise<FlashSale | null> {
  const res = await apiRequest<FlashSaleDetailResponse>(
    `/flash-sales/id/${flashSaleId}`,
    { method: 'PATCH', body: payload },
  );
  return res.flashSale ?? null;
}

export async function deleteFlashSale(flashSaleId: string): Promise<void> {
  await apiRequest<void>(`/flash-sales/id/${flashSaleId}`, {
    method: 'DELETE',
  });
}
