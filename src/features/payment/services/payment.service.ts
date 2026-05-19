import { apiRequest } from '@/lib/api/http';
import type {
  CreatePaymentUrlPayload,
  CreatePaymentUrlResponse,
  ListPaymentsParams,
  Payment,
  PaymentDetailResponse,
  PaymentsListResponse,
  RefundPaymentPayload,
  RetryPaymentPayload,
} from '@/features/payment/types/payment.types';
import type { PaymentMethod } from '@/features/common/types/enums';

export async function getPaymentByOrderId(
  orderId: string,
): Promise<Payment | null> {
  try {
    const res = await apiRequest<PaymentDetailResponse>(
      `/payments/orders/${orderId}`,
    );
    return res.payment ?? null;
  } catch {
    return null;
  }
}

export async function retryPayment(
  orderId: string,
  payload: RetryPaymentPayload = {},
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/orders/${orderId}/retry`,
    { method: 'POST', body: payload },
  );
  return res.payment ?? null;
}

export async function createPaymentUrl(
  orderId: string,
  payload: CreatePaymentUrlPayload,
): Promise<string | null> {
  const res = await apiRequest<CreatePaymentUrlResponse>(
    `/payments/orders/${orderId}/url`,
    { method: 'POST', body: payload },
  );
  return res.paymentUrl ?? null;
}

export async function listPayments(
  params: ListPaymentsParams = {},
): Promise<PaymentsListResponse> {
  return apiRequest<PaymentsListResponse>('/payments/management', {
    query: params,
  });
}

export async function getPayment(
  paymentId: string,
  params: { includeDeleted?: boolean } = {},
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/id/${paymentId}`,
    { query: params },
  );
  return res.payment ?? null;
}

export async function getManagementPaymentByOrderId(
  orderId: string,
  params: { includeDeleted?: boolean } = {},
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/orders/${orderId}`,
    { query: params },
  );
  return res.payment ?? null;
}

export async function updatePaymentMethod(
  orderId: string,
  paymentMethod: PaymentMethod,
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/orders/${orderId}/method`,
    { method: 'PATCH', body: { paymentMethod } },
  );
  return res.payment ?? null;
}

export async function updatePaymentStatus(
  paymentId: string,
  status: string,
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/id/${paymentId}/status`,
    { method: 'PATCH', body: { status } },
  );
  return res.payment ?? null;
}

export async function retryPaymentAsAdmin(
  orderId: string,
  payload: RetryPaymentPayload = {},
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/orders/${orderId}/retry`,
    { method: 'POST', body: payload },
  );
  return res.payment ?? null;
}

export async function softDeletePayment(
  paymentId: string,
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/id/${paymentId}`,
    { method: 'DELETE' },
  );
  return res.payment ?? null;
}

export async function restorePayment(
  paymentId: string,
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/id/${paymentId}/restore`,
    { method: 'PATCH' },
  );
  return res.payment ?? null;
}

export async function refundPayment(
  orderId: string,
  payload: RefundPaymentPayload,
): Promise<Payment | null> {
  const res = await apiRequest<PaymentDetailResponse>(
    `/payments/management/orders/${orderId}/refund`,
    { method: 'POST', body: payload },
  );
  return res.payment ?? null;
}
