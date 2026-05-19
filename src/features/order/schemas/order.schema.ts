import { z } from 'zod';

import {
  orderStatusSchema,
  paymentMethodSchema,
  shipmentAddressBodySchema,
  uuidv7Schema,
} from '@/features/common/schemas/common.schema';

export const createOrderItemSchema = z.object({
  variantId: uuidv7Schema,
  quantity: z.number().int().positive(),
});

export const createOrderSchema = z.object({
  orderItems: z.array(createOrderItemSchema).min(1),
  shipmentAddress: shipmentAddressBodySchema,
  paymentMethod: paymentMethodSchema,
  voucherCode: z.string().trim().max(100).optional(),
  usedPoint: z.number().int().gte(0).optional(),
  note: z.string().trim().max(1000).optional(),
  cartId: uuidv7Schema.optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const cancelOrderSchema = z.object({
  reason: z.string().trim().max(1000).optional(),
});

export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  reason: z.string().trim().max(1000).optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const exchangeOrderItemSchema = z.object({
  sourceOrderItemId: uuidv7Schema,
  targetVariantId: uuidv7Schema,
  quantity: z.number().int().positive(),
});

export const createExchangeOrderSchema = z.object({
  reason: z.string().trim().min(1).max(1000),
  exchangeOrderItems: z.array(exchangeOrderItemSchema).min(1),
  shipmentAddress: shipmentAddressBodySchema,
  note: z.string().trim().max(1000).optional(),
});

export type CreateExchangeOrderInput = z.infer<
  typeof createExchangeOrderSchema
>;

export const returnOrderItemSchema = z.object({
  sourceOrderItemId: uuidv7Schema,
  quantity: z.number().int().positive(),
});

export const createReturnOrderSchema = z.object({
  reason: z.string().trim().min(1).max(1000),
  returnOrderItems: z.array(returnOrderItemSchema).min(1),
  shipmentAddress: shipmentAddressBodySchema,
  note: z.string().trim().max(1000).optional(),
});

export type CreateReturnOrderInput = z.infer<typeof createReturnOrderSchema>;
