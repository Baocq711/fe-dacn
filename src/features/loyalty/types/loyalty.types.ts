import type { PaginationResponse } from '@/features/common/types/api.types';

export interface PointsBalance {
  points: number;
}

export type PointTransactionType = string;

export interface PointTransaction {
  pointTransactionId: string;
  userId: string;
  type: PointTransactionType;
  points: number;
  balanceAfter: number;
  referenceType?: string | null;
  referenceId?: string | null;
  description?: string | null;
  createdAt?: string | null;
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

export interface EarnPointsPayload {
  userId: string;
  points: number;
  referenceType?: string;
  referenceId?: string;
  description?: string;
}

export interface RedeemPointsPayload extends EarnPointsPayload {}

export interface RefundPointsPayload {
  userId: string;
  referenceType: string;
  referenceId: string;
}

export interface AdjustPointsPayload {
  userId: string;
  points: number;
  description?: string;
}

export interface MutatePointsResponse {
  balanceAfter: number;
}

export type { PaginationResponse };
