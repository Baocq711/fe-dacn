import { apiRequest } from '@/lib/api/http';
import type {
  AdjustPointsPayload,
  EarnPointsPayload,
  MutatePointsResponse,
  PointHistoryParams,
  PointHistoryResponse,
  PointsBalance,
  RedeemPointsPayload,
  RefundPointsPayload,
} from '@/features/loyalty/types/loyalty.types';

export async function getPointsBalance(userId: string): Promise<PointsBalance> {
  return apiRequest<PointsBalance>(`/loyalty/users/${userId}/balance`);
}

export async function getPointHistory(
  userId: string,
  params: PointHistoryParams = {},
): Promise<PointHistoryResponse> {
  return apiRequest<PointHistoryResponse>(`/loyalty/users/${userId}/history`, {
    query: params,
  });
}

export async function earnPoints(
  payload: EarnPointsPayload,
): Promise<MutatePointsResponse> {
  return apiRequest<MutatePointsResponse>('/loyalty/earn', {
    method: 'POST',
    body: payload,
  });
}

export async function redeemPoints(
  payload: RedeemPointsPayload,
): Promise<MutatePointsResponse> {
  return apiRequest<MutatePointsResponse>('/loyalty/redeem', {
    method: 'POST',
    body: payload,
  });
}

export async function refundPoints(
  payload: RefundPointsPayload,
): Promise<MutatePointsResponse> {
  return apiRequest<MutatePointsResponse>('/loyalty/refund', {
    method: 'POST',
    body: payload,
  });
}

export async function adjustPoints(
  payload: AdjustPointsPayload,
): Promise<MutatePointsResponse> {
  return apiRequest<MutatePointsResponse>('/loyalty/management/adjust', {
    method: 'POST',
    body: payload,
  });
}

export async function lookupUserLoyalty(userId: string): Promise<{
  balance: PointsBalance;
  history: PointHistoryResponse;
}> {
  const [balance, history] = await Promise.all([
    getPointsBalance(userId).catch(() => ({ points: 0 })),
    getPointHistory(userId, { page: 1, perPage: 20 }).catch(() => ({
      transactions: [],
      totalItems: 0,
      currentPage: 1,
      pageSize: 20,
      totalPages: 0,
    })),
  ]);
  return { balance, history };
}
