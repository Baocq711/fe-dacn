import type { PaginationResponse } from '@/features/common/types/api.types';
import type { ReturnStatus } from '@/features/common/types/enums';

export type { ReturnStatus };

export type ReturnReasonCode =
  | 'wrong_size'
  | 'wrong_item'
  | 'defective'
  | 'not_as_described'
  | 'damaged_in_transit'
  | 'changed_mind'
  | 'other';

export const RETURN_REASON_CODE_VALUES: readonly ReturnReasonCode[] = [
  'wrong_size',
  'wrong_item',
  'defective',
  'not_as_described',
  'damaged_in_transit',
  'changed_mind',
  'other',
] as const;

export type RefundMethod = 'original' | 'loyalty';

export const REFUND_METHOD_VALUES: readonly RefundMethod[] = [
  'original',
  'loyalty',
] as const;

export type ItemCondition = 'new' | 'used' | 'damaged';

export const ITEM_CONDITION_VALUES: readonly ItemCondition[] = [
  'new',
  'used',
  'damaged',
] as const;

export interface ReturnRequest {
  returnRequestId: string;
  orderId: string;
  userId: string;
  status: ReturnStatus;
  reasonCode: ReturnReasonCode;
  reasonText?: string | null;
  photos?: string[];
  adminNote?: string | null;
  refundMethod: RefundMethod;
  refundAmount: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ReturnRequestItem {
  returnRequestItemId: string;
  returnRequestId: string;
  orderItemId: string;
  quantity: number;
  itemCondition: ItemCondition;
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  itemImages?: string[];
  finalPrice: number;
  purchasedQuantity: number;
  createdAt?: string | null;
}

export interface ReturnRequestWithItems {
  returnRequest: ReturnRequest;
  items: ReturnRequestItem[];
}

export interface CreateReturnRequestItemPayload {
  orderItemId: string;
  quantity: number;
  itemCondition: ItemCondition;
}

export interface CreateReturnRequestPayload {
  orderId: string;
  reasonCode: ReturnReasonCode;
  reasonText?: string;
  photos?: string[];
  refundMethod: RefundMethod;
  items: CreateReturnRequestItemPayload[];
}

export interface AdminActionPayload {
  adminNote?: string;
}

export interface ListReturnsParams {
  page?: number;
  limit?: number;
  status?: ReturnStatus;
}

export interface ListReturnsResponse {
  returnRequests: ReturnRequest[];
  pagination: PaginationResponse;
}

export interface ReturnRequestSingleResponse {
  returnRequest: ReturnRequest;
}
