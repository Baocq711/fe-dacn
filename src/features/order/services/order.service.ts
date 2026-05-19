import { apiRequest } from '@/lib/api/http';
import type {
  CancelOrderPayload,
  CancelOrderResponse,
  CreateExchangePayload,
  CreateOrderPayload,
  CreateOrderResponse,
  CreateReturnPayload,
  GetOrderRelationsResponse,
  GetOrderResponse,
  ListOrdersParams,
  ListOrdersResponse,
  Order,
  OrderDetail,
  OrderRelation,
  RestoreOrderResponse,
  SoftDeleteOrderResponse,
  UpdateOrderStatusPayload,
  UpdateOrderStatusResponse,
} from '@/features/order/types/order.types';
import type { PaginationQuery } from '@/features/common/types/api.types';

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<OrderDetail | null> {
  const res = await apiRequest<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: payload,
  });
  return res.orderDetail ?? null;
}

export async function listMyOrders(
  params: ListOrdersParams = {},
): Promise<ListOrdersResponse> {
  return apiRequest<ListOrdersResponse>('/orders', { query: params });
}

export async function listOrders(
  params: ListOrdersParams = {},
): Promise<ListOrdersResponse> {
  return apiRequest<ListOrdersResponse>('/orders/management', {
    query: params,
  });
}

export async function getOrder(orderId: string): Promise<OrderDetail | null> {
  try {
    const res = await apiRequest<GetOrderResponse>(`/orders/id/${orderId}`);
    return res.orderDetail ?? null;
  } catch {
    return null;
  }
}

export async function getManagementOrder(
  orderId: string,
  params: { includeDeleted?: boolean } = {},
): Promise<OrderDetail | null> {
  try {
    const res = await apiRequest<GetOrderResponse>(
      `/orders/management/id/${orderId}`,
      { query: params },
    );
    return res.orderDetail ?? null;
  } catch {
    return null;
  }
}

export async function getOrderRelations(
  orderId: string,
  params: PaginationQuery = {},
): Promise<GetOrderRelationsResponse> {
  return apiRequest<GetOrderRelationsResponse>(
    `/orders/id/${orderId}/relations`,
    { query: params },
  );
}

export async function getManagementOrderRelations(
  orderId: string,
  params: PaginationQuery = {},
): Promise<GetOrderRelationsResponse> {
  return apiRequest<GetOrderRelationsResponse>(
    `/orders/management/id/${orderId}/relations`,
    { query: params },
  );
}

export async function cancelOrder(
  orderId: string,
  reason?: string,
): Promise<Order | null> {
  const payload: CancelOrderPayload = { reason };
  const res = await apiRequest<CancelOrderResponse>(
    `/orders/id/${orderId}/cancel`,
    { method: 'PATCH', body: payload },
  );
  return res.order ?? null;
}

export async function updateOrderStatus(
  orderId: string,
  payload: UpdateOrderStatusPayload,
): Promise<Order | null> {
  const res = await apiRequest<UpdateOrderStatusResponse>(
    `/orders/management/id/${orderId}/status`,
    { method: 'PATCH', body: payload },
  );
  return res.order ?? null;
}

export async function softDeleteOrder(orderId: string): Promise<Order | null> {
  const res = await apiRequest<SoftDeleteOrderResponse>(
    `/orders/management/id/${orderId}`,
    { method: 'DELETE' },
  );
  return res.order ?? null;
}

export async function restoreOrder(orderId: string): Promise<Order | null> {
  const res = await apiRequest<RestoreOrderResponse>(
    `/orders/management/id/${orderId}/restore`,
    { method: 'PATCH' },
  );
  return res.order ?? null;
}

export async function createExchangeOrder(
  parentOrderId: string,
  payload: CreateExchangePayload,
): Promise<OrderDetail | null> {
  const res = await apiRequest<CreateOrderResponse>(
    `/orders/id/${parentOrderId}/exchange`,
    { method: 'POST', body: payload },
  );
  return res.orderDetail ?? null;
}

export async function createReturnOrder(
  parentOrderId: string,
  payload: CreateReturnPayload,
): Promise<OrderDetail | null> {
  const res = await apiRequest<CreateOrderResponse>(
    `/orders/id/${parentOrderId}/return`,
    { method: 'POST', body: payload },
  );
  return res.orderDetail ?? null;
}

export type { OrderRelation };
