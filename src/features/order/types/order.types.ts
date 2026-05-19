import type { PaginationResponse } from '@/features/common/types/api.types';
import type {
  ItemType,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  RelationType,
  ShipmentStatus,
} from '@/features/common/types/enums';

export type { OrderStatus, OrderType, PaymentMethod };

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
  orderItemId: string;
  orderId?: string;
  productId?: string;
  variantId?: string;
  productName?: string;
  sku?: string;
  images?: string[];
  originalPrice?: number;
  appliedDiscount?: number;
  finalPrice?: number;
  quantity: number;
  itemType?: ItemType;
  linkedItemId?: string | null;
  createdAt?: string | null;
}

export interface Order {
  orderId: string;
  userId?: string;
  status: OrderStatus;
  orderType?: OrderType;
  totalProductsPrice?: number;
  shipmentFee?: number;
  voucherDiscount?: number;
  pointDiscount?: number;
  finalAmount?: number;
  shipmentAddress?: ShipmentAddressBody | null;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  shipmentStatus?: ShipmentStatus;
  note?: string | null;
  reason?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface OrderRelation {
  relationId: string;
  sourceOrderId: string;
  targetOrderId: string;
  type: RelationType;
  createdAt?: string | null;
}

export interface Payment {
  paymentId: string;
  orderId: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  paidAt?: string | null;
  transactionNo?: number | null;
  bankCode?: string | null;
  cardType?: string | null;
  txnRef?: string | null;
  vnpayResponseCode?: number | null;
  vnpayPayDate?: string | null;
  vnpayTransactionStatus?: number | null;
  urlExpiresAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface Shipment {
  shipmentId: string;
  orderId: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  status: ShipmentStatus;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface OrderDetail {
  order: Order | null;
  orderItems: OrderItem[];
  relations: OrderRelation[];
  payment?: Payment | null;
  shipment?: Shipment | null;
}

export interface CreateOrderResponse {
  orderDetail: OrderDetail;
}

export interface GetOrderResponse {
  orderDetail: OrderDetail | null;
}

export interface ListOrdersResponse {
  orders: Order[];
  pagination: PaginationResponse;
}

export interface GetOrderRelationsResponse {
  relations: OrderRelation[];
  pagination: PaginationResponse;
}

export interface CancelOrderResponse {
  order: Order | null;
}

export interface UpdateOrderStatusResponse {
  order: Order | null;
}

export interface SoftDeleteOrderResponse {
  order: Order | null;
}

export interface RestoreOrderResponse {
  order: Order | null;
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  orderBy?: 'createdAt' | 'updatedAt' | 'finalAmount' | 'status';
  status?: OrderStatus;
  orderType?: OrderType;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  shipmentStatus?: ShipmentStatus;
  userId?: string;
  includeDeleted?: boolean;
}

export interface CancelOrderPayload {
  reason?: string;
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus;
  reason?: string;
}

export interface ExchangeOrderItemPayload {
  sourceOrderItemId: string;
  targetVariantId: string;
  quantity: number;
}

export interface CreateExchangePayload {
  reason: string;
  exchangeOrderItems: ExchangeOrderItemPayload[];
  shipmentAddress: ShipmentAddressBody;
  note?: string;
}

export interface ReturnOrderItemPayload {
  sourceOrderItemId: string;
  quantity: number;
}

export interface CreateReturnPayload {
  reason: string;
  returnOrderItems: ReturnOrderItemPayload[];
  shipmentAddress: ShipmentAddressBody;
  note?: string;
}
