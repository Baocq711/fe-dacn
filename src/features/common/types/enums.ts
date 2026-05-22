export type Gender = 'unspecified' | 'male' | 'female' | 'other';

export type CartStatus = 'active' | 'checked_out';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packing'
  | 'handed_to_carrier'
  | 'delivering'
  | 'completed'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export type OrderType = 'standard' | 'exchange' | 'return';

export type PaymentMethod =
  | 'cod'
  | 'bank_transfer'
  | 'credit_card'
  | 'e_wallet'
  | 'vnpay';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type ShipmentStatus =
  | 'pending'
  | 'shipped'
  | 'in_transit'
  | 'delivered'
  | 'returned';

export type RelationType = 'exchange' | 'return' | 'split' | 'merge';

export type ItemType = 'sale' | 'return' | 'exchange';

export type FlashSaleStatus = 'scheduled' | 'active' | 'ended';

export type ReturnStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'received'
  | 'refunded'
  | 'cancelled';

export type PromotionDiscountType = 'percentage' | 'fixed_amount';
export type PromotionTargetType = 'product' | 'order' | 'category';

export type BulkDiscountType = 'percentage' | 'fixed_amount';

export type ImageFolder = 'products' | 'variants';

export const ORDER_STATUS_VALUES: readonly OrderStatus[] = [
  'pending',
  'confirmed',
  'packing',
  'handed_to_carrier',
  'delivering',
  'completed',
  'cancelled',
  'returned',
  'refunded',
] as const;

export const ORDER_TYPE_VALUES: readonly OrderType[] = [
  'standard',
  'exchange',
  'return',
] as const;

export const PAYMENT_METHOD_VALUES: readonly PaymentMethod[] = [
  'cod',
  'bank_transfer',
  'credit_card',
  'e_wallet',
  'vnpay',
] as const;

export const PAYMENT_STATUS_VALUES: readonly PaymentStatus[] = [
  'pending',
  'paid',
  'failed',
  'refunded',
] as const;

export const SHIPMENT_STATUS_VALUES: readonly ShipmentStatus[] = [
  'pending',
  'shipped',
  'in_transit',
  'delivered',
  'returned',
] as const;

export const CART_STATUS_VALUES: readonly CartStatus[] = [
  'active',
  'checked_out',
] as const;

export const GENDER_VALUES: readonly Gender[] = [
  'unspecified',
  'male',
  'female',
  'other',
] as const;

export const RETURN_STATUS_VALUES: readonly ReturnStatus[] = [
  'pending_approval',
  'approved',
  'rejected',
  'received',
  'refunded',
  'cancelled',
] as const;
