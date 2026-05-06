// import type { Pagination } from './common';

// ─── Shipping Address ───

export interface ShippingAddress {
  name: string;
  phone: string;
  province_code: string;
  district_code: string;
  ward_code: string;
  detail: string;
}

// ─── Order ───

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKING'
  | 'HANDED_TO_CARRIER'
  | 'SHIPPING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED';

export type RefundStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REFUNDED';

export type PaymentMethod =
  | 'COD'
  | 'BANK_TRANSFER'
  | 'CREDIT_CARD'
  | 'E_WALLET';

export interface Order {
  orderId: string;
  userId: string;
  status: OrderStatus;
  totalProductsPrice: number;
  shippingFee: number;
  voucherDiscount: number;
  pointDiscount: number;
  finalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  note?: string;
  orderType: string;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  orderItemId: string;
  orderId: string;
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  images: string[];
  originalPrice: number;
  appliedDiscount: number;
  finalPrice: number;
  quantity: number;
  itemType: string;
  linkedItemId?: string;
}

export interface Payment {
  paymentId: string;
  orderId: string;
  method: string;
  status: string;
  amount: number;
  paidAt?: string;
}

export interface Shipping {
  shipmentId: string;
  orderId: string;
  carrier?: string;
  trackingNumber?: string;
  status: string;
  shippedAt?: string;
  deliveredAt?: string;
}

export interface OrderDetail {
  order: Order;
  items: OrderItem[];
  payment?: Payment;
  shipping?: Shipping;
}

// export interface OrderListResponse {
//   orders: Order[];
//   pagination: Pagination;
// }

// ─── Create Order ───

export interface CreateOrderItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  cartId?: string;
  items?: CreateOrderItemInput[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  note?: string;
  expectedShippingFee: number;
}

export interface CancelOrderRequest {
  reason?: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

// ─── Order List Params ───

export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  userId?: string;
}
