import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

const itemRefSchema = z.object({
  variantId: uuidv7Schema,
  quantity: z.number().int().min(1),
});

export const checkStockSchema = z.object({
  items: z.array(itemRefSchema).min(1),
});

export type CheckStockInput = z.infer<typeof checkStockSchema>;

export const updateStockSchema = z.object({
  stock: z.number().int().gte(0).optional(),
  note: z.string().max(1000).optional(),
});

export type UpdateStockInput = z.infer<typeof updateStockSchema>;

export const setLowStockThresholdSchema = z.object({
  threshold: z.number().int().gte(0).optional(),
});

export type SetLowStockThresholdInput = z.infer<
  typeof setLowStockThresholdSchema
>;

export const setAllowPreOrderSchema = z.object({
  allowPreOrder: z.boolean().optional(),
});

export type SetAllowPreOrderInput = z.infer<typeof setAllowPreOrderSchema>;

export const reserveStockSchema = z.object({
  orderId: uuidv7Schema,
  items: z.array(itemRefSchema).min(1),
});

export type ReserveStockInput = z.infer<typeof reserveStockSchema>;

export const releaseStockSchema = reserveStockSchema;
export type ReleaseStockInput = z.infer<typeof releaseStockSchema>;

export const deductStockSchema = reserveStockSchema;
export type DeductStockInput = z.infer<typeof deductStockSchema>;

export const returnStockSchema = reserveStockSchema.extend({
  note: z.string().max(1000).optional(),
});

export type ReturnStockInput = z.infer<typeof returnStockSchema>;
