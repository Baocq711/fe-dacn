import type { PaginationResponse } from '@/features/common/types/api.types';

export type PaymentMethod =
  | 'cod'
  | 'bank_transfer'
  | 'credit_card'
  | 'e_wallet'
  | 'vnpay';

export interface ShipmentAddressBody {
  name: string;
  phone: string;
  provinceCode: string;
  districtCode: string;
  wardCode: string;
  detail: string;
}

export interface CreateOrderItemBody {
  variantId: string;
  quantity: number;
}

export interface CreateOrderPayload {
  orderItems: CreateOrderItemBody[];
  shipmentAddress: ShipmentAddressBody;
  paymentMethod: PaymentMethod;
  voucherCode?: string;
  usedPoint?: number;
  note?: string;
  cartId?: string;
}

export interface OrderItem {
  orderItemId?: string;
  productId?: string;
  variantId?: string;
  productName?: string;
  variantName?: string;
  sku?: string;
  quantity: number;
  originalPrice?: number;
  finalPrice?: number;
  images?: string[];
}

export interface Order {
  orderId: string;
  userId?: string;
  status: string;
  orderType?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  shipmentStatus?: string;
  totalProductsPrice?: number;
  shippingFee?: number;
  voucherDiscount?: number;
  pointDiscount?: number;
  finalAmount?: number;
  note?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderDetail {
  order?: Order;
  orderItems?: OrderItem[];
  items?: OrderItem[];
  shipmentAddress?: ShipmentAddressBody;
  payment?: Payment;
  shipment?: Shipment;
}

export interface Payment {
  paymentId: string;
  orderId: string;
  paymentMethod: string;
  status: string;
  amount: number;
  paidAt?: string | null;
}

export interface Shipment {
  shipmentId: string;
  orderId: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  status: string;
  estimatedDelivery?: string | null;
  dateShipped?: string | null;
  dateDelivered?: string | null;
}

export interface CreateOrderResponse {
  orderDetail: OrderDetail;
}

export interface GetOrderResponse {
  orderDetail: OrderDetail;
}

export interface ListOrdersResponse {
  orders: Order[];
  pagination: PaginationResponse;
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  orderBy?: string;
  status?: string;
  orderType?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  shipmentStatus?: string;
  includeDeleted?: boolean;
  search?: string;
}
