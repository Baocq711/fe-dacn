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
  id: string;
  user_id: string;
  status: OrderStatus;
  total_products_price: number;
  shipping_fee: number;
  voucher_discount: number;
  point_discount: number;
  final_amount: number;
  shipping_address: ShippingAddress;
  payment_method: PaymentMethod;
  note?: string;
  order_type: string;
  reason?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  sku: string;
  images: string[];
  original_price: number;
  applied_discount: number;
  final_price: number;
  quantity: number;
  item_type: string;
  linked_item_id?: string;
}

export interface Payment {
  id: string;
  order_id: string;
  method: string;
  status: string;
  amount: number;
  paid_at?: string;
}

export interface Shipping {
  id: string;
  order_id: string;
  carrier?: string;
  tracking_number?: string;
  status: string;
  shipped_at?: string;
  delivered_at?: string;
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
  product_id: string;
  variant_id: string;
  quantity: number;
}

export interface CreateOrderRequest {
  cart_id?: string;
  items?: CreateOrderItemInput[];
  shipping_address: ShippingAddress;
  payment_method: PaymentMethod;
  note?: string;
  expected_shipping_fee: number;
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
  user_id?: string;
}
