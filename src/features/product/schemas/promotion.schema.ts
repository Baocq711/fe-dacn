import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

const discountTypeSchema = z.enum(['percentage', 'fixed_amount']);
const targetTypeSchema = z.enum(['product', 'order', 'category']);

export const createPromotionSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().max(1000).optional(),
  discountType: discountTypeSchema,
  discountValue: z.number().int().min(1),
  targetType: targetTypeSchema,
  couponCode: z.string().min(1).max(255).optional(),
  minOrderAmount: z.number().int().min(0).optional(),
  maxDiscountAmount: z.number().int().min(1).optional(),
  usageLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).optional(),
  startDate: z.string(),
  endDate: z.string(),
  productIds: z.array(uuidv7Schema).optional(),
  categoryIds: z.array(uuidv7Schema).optional(),
});

export type CreatePromotionInput = z.infer<typeof createPromotionSchema>;

export const updatePromotionSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  discountValue: z.number().int().min(1).optional(),
  minOrderAmount: z.number().int().min(0).optional(),
  maxDiscountAmount: z.number().int().min(1).optional(),
  usageLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().optional(),
  productIds: z.array(uuidv7Schema).optional(),
  categoryIds: z.array(uuidv7Schema).optional(),
});

export type UpdatePromotionInput = z.infer<typeof updatePromotionSchema>;

export const validatePromotionItemSchema = z.object({
  productId: uuidv7Schema,
  variantId: uuidv7Schema,
  quantity: z.number().int().min(1),
  unitPrice: z.number().int().min(0),
});

export const validatePromotionSchema = z.object({
  couponCode: z.string().min(1).max(255).optional(),
  promotionId: uuidv7Schema.optional(),
  userId: uuidv7Schema,
  items: z.array(validatePromotionItemSchema).min(1),
});

export type ValidatePromotionInput = z.infer<typeof validatePromotionSchema>;
