import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

export const addToCartSchema = z.object({
  variantId: uuidv7Schema,
  quantity: z.number().int().positive(),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive(),
});

export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
