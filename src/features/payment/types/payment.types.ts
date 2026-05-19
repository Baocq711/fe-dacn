import type { PaginationResponse } from '@/features/common/types/api.types';
import type {
  PaymentMethod,
  PaymentStatus,
} from '@/features/common/types/enums';

export type { PaymentMethod, PaymentStatus };

export interface Payment {
  paymentId: string;
  orderId: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  paidAt?: string | null;
  transactionNo?: number | null;
  bankCode?: string | null;
  cardType?: string | null;
  txnRef?: string | null;
  vnpayResponseCode?: number | null;
  vnpayPayDate?: string | null;
  vnpayTransactionStatus?: number | null;
  urlExpiresAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface PaymentDetailResponse {
  payment: Payment | null;
}

export interface PaymentsListResponse {
  payments: Payment[];
  pagination: PaginationResponse;
}

export interface CreatePaymentUrlPayload {
  locale: 'vn' | 'en';
  returnUrl?: string;
}

export interface CreatePaymentUrlResponse {
  paymentUrl: string;
}

export interface RetryPaymentPayload {
  paymentMethod?: PaymentMethod;
}

export interface RefundPaymentPayload {
  reason: string;
  amount?: number;
}

export interface ListPaymentsParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  orderBy?: 'createdAt' | 'updatedAt' | 'amount' | 'status';
  status?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  orderId?: string;
  includeDeleted?: boolean;
}
