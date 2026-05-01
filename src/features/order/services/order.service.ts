import { apiRequest } from '@/lib/api/http';
import type {
  CreateOrderPayload,
  CreateOrderResponse,
  GetOrderResponse,
  ListOrdersParams,
  ListOrdersResponse,
  Order,
  OrderDetail,
  Payment,
  Shipment,
  ShipmentAddressBody,
} from '@/features/order/types/order.types';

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
): Promise<OrderDetail | null> {
  try {
    const res = await apiRequest<GetOrderResponse>(
      `/orders/management/id/${orderId}`,
    );
    return res.orderDetail ?? null;
  } catch {
    return null;
  }
}

export async function cancelOrder(
  orderId: string,
  reason?: string,
): Promise<Order> {
  const res = await apiRequest<{ order: Order }>(
    `/orders/id/${orderId}/cancel`,
    {
      method: 'PATCH',
      body: { reason },
    },
  );
  return res.order;
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<Order> {
  const res = await apiRequest<{ order: Order }>(
    `/orders/management/id/${orderId}/status`,
    {
      method: 'PATCH',
      body: { status },
    },
  );
  return res.order;
}

export async function getPaymentByOrderId(
  orderId: string,
): Promise<Payment | null> {
  try {
    const res = await apiRequest<{ payment: Payment }>(
      `/payments/orders/${orderId}`,
    );
    return res.payment ?? null;
  } catch {
    return null;
  }
}

export async function getShipmentByOrderId(
  orderId: string,
): Promise<Shipment | null> {
  try {
    const res = await apiRequest<{ shipment: Shipment }>(
      `/shipments/orders/${orderId}`,
    );
    return res.shipment ?? null;
  } catch {
    return null;
  }
}

export async function retryPayment(orderId: string): Promise<Payment | null> {
  const res = await apiRequest<{ payment: Payment }>(
    `/payments/orders/${orderId}/retry`,
    { method: 'POST' },
  );
  return res.payment ?? null;
}

export async function createPaymentUrl(
  orderId: string,
): Promise<string | null> {
  const res = await apiRequest<{ paymentUrl?: string; url?: string }>(
    `/payments/orders/${orderId}/url`,
    { method: 'POST' },
  );
  return res.paymentUrl ?? res.url ?? null;
}

export interface ReturnOrderItemPayload {
  variantId: string;
  quantity: number;
}

export interface CreateReturnPayload {
  reason: string;
  returnOrderItems: ReturnOrderItemPayload[];
  shipmentAddress: ShipmentAddressBody;
  note?: string;
}

export async function createReturn(
  parentOrderId: string,
  payload: CreateReturnPayload,
): Promise<OrderDetail> {
  const res = await apiRequest<{ orderDetail: OrderDetail }>(
    `/orders/id/${parentOrderId}/return`,
    { method: 'POST', body: payload },
  );
  return res.orderDetail;
}

export async function refundPayment(orderId: string): Promise<void> {
  await apiRequest<unknown>(`/payments/management/orders/${orderId}/refund`, {
    method: 'POST',
  });
}

