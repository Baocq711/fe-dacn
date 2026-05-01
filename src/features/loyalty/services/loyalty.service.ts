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
