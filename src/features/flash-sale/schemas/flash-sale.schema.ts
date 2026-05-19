import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

const flashSaleItemPayloadSchema = z.object({
  variantId: uuidv7Schema,
  flashPrice: z.number().int().positive().optional(),
  stockLimit: z.number().int().positive().optional(),
});

export const createFlashSaleSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().max(1000).optional(),
  startTime: z.string(),
  endTime: z.string(),
  items: z.array(flashSaleItemPayloadSchema).min(1),
});

export type CreateFlashSaleInput = z.infer<typeof createFlashSaleSchema>;

const updateFlashSaleItemSchema = flashSaleItemPayloadSchema.extend({
  flashSaleItemId: uuidv7Schema.optional(),
});

export const updateFlashSaleSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isActive: z.boolean().optional(),
  items: z.array(updateFlashSaleItemSchema).optional(),
});

export type UpdateFlashSaleInput = z.infer<typeof updateFlashSaleSchema>;
