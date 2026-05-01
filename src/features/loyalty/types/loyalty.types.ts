import type { PaginationResponse } from '@/features/common/types/api.types';

export interface PointsBalance {
  points: number;
}

export type PointTransactionType = 'earn' | 'redeem' | 'refund' | 'adjust';

export interface PointTransaction {
  transactionId: string;
  userId: string;
  type: PointTransactionType;
  points: number;
  balanceAfter: number;
  referenceType?: string | null;
  referenceId?: string | null;
  description?: string | null;
  createdAt: string;
}

export interface PointHistoryResponse {
  transactions: PointTransaction[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

export interface PointHistoryParams {
  page?: number;
  perPage?: number;
}

export type { PaginationResponse };
