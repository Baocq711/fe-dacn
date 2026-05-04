import { apiRequest } from '@/lib/api/http';
import type {
  PointsBalance,
  PointHistoryResponse,
  PointHistoryParams,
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
