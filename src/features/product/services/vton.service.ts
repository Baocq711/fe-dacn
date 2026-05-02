import { apiRequest } from '@/lib/api/http';
import type {
  VirtualTryOnRequest,
  VirtualTryOnResponse,
} from '@/features/product/types/vton.types';

export async function createVirtualTryOn(
  payload: VirtualTryOnRequest,
): Promise<VirtualTryOnResponse> {
  return apiRequest<VirtualTryOnResponse>('/products/virtual-try-on', {
    method: 'POST',
    body: payload,
  });
}
