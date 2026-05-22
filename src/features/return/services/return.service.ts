import { apiRequest } from '@/lib/api/http';
import type {
  AdminActionPayload,
  CreateReturnRequestPayload,
  ListReturnsParams,
  ListReturnsResponse,
  ReturnRequest,
  ReturnRequestSingleResponse,
  ReturnRequestWithItems,
} from '@/features/return/types/return.types';

// ─── User-facing ─────────────────────────────────────────────────────────────

export async function listReturns(
  params: ListReturnsParams = {},
): Promise<ListReturnsResponse> {
  return apiRequest<ListReturnsResponse>('/returns', { query: params });
}

export async function createReturnRequest(
  payload: CreateReturnRequestPayload,
): Promise<ReturnRequestWithItems> {
  return apiRequest<ReturnRequestWithItems>('/returns', {
    method: 'POST',
    body: payload,
  });
}

export async function getReturnRequest(
  returnRequestId: string,
): Promise<ReturnRequestWithItems | null> {
  try {
    return await apiRequest<ReturnRequestWithItems>(
      `/returns/${returnRequestId}`,
    );
  } catch {
    return null;
  }
}

export async function cancelReturnRequest(
  returnRequestId: string,
): Promise<ReturnRequest | null> {
  const res = await apiRequest<ReturnRequestSingleResponse>(
    `/returns/${returnRequestId}/cancel`,
    { method: 'POST' },
  );
  return res.returnRequest ?? null;
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export async function listAdminReturns(
  params: ListReturnsParams = {},
): Promise<ListReturnsResponse> {
  return apiRequest<ListReturnsResponse>('/admin/returns', { query: params });
}

export async function approveReturn(
  returnRequestId: string,
  payload: AdminActionPayload = {},
): Promise<ReturnRequest | null> {
  const res = await apiRequest<ReturnRequestSingleResponse>(
    `/admin/returns/${returnRequestId}/approve`,
    { method: 'POST', body: payload },
  );
  return res.returnRequest ?? null;
}

export async function rejectReturn(
  returnRequestId: string,
  payload: AdminActionPayload = {},
): Promise<ReturnRequest | null> {
  const res = await apiRequest<ReturnRequestSingleResponse>(
    `/admin/returns/${returnRequestId}/reject`,
    { method: 'POST', body: payload },
  );
  return res.returnRequest ?? null;
}

export async function confirmReceivedReturn(
  returnRequestId: string,
  payload: AdminActionPayload = {},
): Promise<ReturnRequest | null> {
  const res = await apiRequest<ReturnRequestSingleResponse>(
    `/admin/returns/${returnRequestId}/confirm-received`,
    { method: 'POST', body: payload },
  );
  return res.returnRequest ?? null;
}

export async function refundReturn(
  returnRequestId: string,
  payload: AdminActionPayload = {},
): Promise<ReturnRequest | null> {
  const res = await apiRequest<ReturnRequestSingleResponse>(
    `/admin/returns/${returnRequestId}/refund`,
    { method: 'POST', body: payload },
  );
  return res.returnRequest ?? null;
}
