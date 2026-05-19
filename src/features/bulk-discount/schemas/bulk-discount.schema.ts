import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

const discountTypeSchema = z.enum(['percentage', 'fixed_amount']);

export const createBulkDiscountTierSchema = z
  .object({
    productId: uuidv7Schema.optional(),
    categoryId: uuidv7Schema.optional(),
    minQuantity: z.number().int().min(1),
    discountType: discountTypeSchema,
    discountValue: z.number().int().min(1),
  })
  .refine((data) => data.productId || data.categoryId, {
    message: 'Cần chỉ định productId hoặc categoryId',
    path: ['productId'],
  });

export type CreateBulkDiscountTierInput = z.infer<
  typeof createBulkDiscountTierSchema
>;

export const updateBulkDiscountTierSchema = z.object({
  minQuantity: z.number().int().min(1).optional(),
  discountValue: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateBulkDiscountTierInput = z.infer<
  typeof updateBulkDiscountTierSchema
>;
