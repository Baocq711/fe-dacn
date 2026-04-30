import { clientApi } from '@/lib/api/client';
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  Order,
} from '../types/order.types';

export async function createOrder(
  body: CreateOrderRequest,
): Promise<Order | null> {
  try {
    const res = await clientApi<CreateOrderResponse>('/api/v1/orders', {
      method: 'POST',
      body,
    });
    return res.data?.order ?? null;
  } catch {
    return null;
  }
}

