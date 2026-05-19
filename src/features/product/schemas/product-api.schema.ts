import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

const variantPayloadShape = {
  sku: z.string().trim().min(1).max(255),
  name: z.string().trim().min(1).max(255),
  price: z.number().int().gte(0).optional(),
  images: z.array(z.string().url()).optional(),
  attributes: z.record(z.string(), z.string()).optional(),
};

const createVariantInlineSchema = z.object({
  variantId: uuidv7Schema.optional(),
  ...variantPayloadShape,
});

export const createProductApiSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().min(1).optional(),
  basePrice: z.number().int().gte(0).optional(),
  attributes: z.record(z.string(), z.string()).optional(),
  categoryId: uuidv7Schema.optional(),
  variants: z.array(createVariantInlineSchema).optional(),
  images: z.array(z.string().url()).optional(),
});

export type CreateProductApiInput = z.infer<typeof createProductApiSchema>;

export const updateProductApiSchema = createProductApiSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type UpdateProductApiInput = z.infer<typeof updateProductApiSchema>;

export const createVariantApiSchema = z.object({
  ...variantPayloadShape,
  stock: z.number().int().gte(0).optional(),
  lowStockThreshold: z.number().int().gte(0).optional(),
  allowPreOrder: z.boolean().optional(),
});

export type CreateVariantApiInput = z.infer<typeof createVariantApiSchema>;

export const updateVariantApiSchema = z.object({
  sku: z.string().trim().min(1).max(255).optional(),
  name: z.string().trim().min(1).max(255).optional(),
  price: z.number().int().gte(0).optional(),
  images: z.array(z.string().url()).optional(),
  attributes: z.record(z.string(), z.string()).optional(),
  lowStockThreshold: z.number().int().gte(0).optional(),
  allowPreOrder: z.boolean().optional(),
});

export type UpdateVariantApiInput = z.infer<typeof updateVariantApiSchema>;

export const virtualTryOnApiSchema = z.object({
  personImageUrl: z.string().url(),
  clothImageUrl: z.string().url(),
  garmentDescription: z.string().trim().min(1).max(500),
  isChecked: z.boolean().optional(),
  isCheckedCrop: z.boolean().optional(),
  denoiseSteps: z.number().int().min(1).max(40).optional(),
  seed: z.number().int().gte(0).optional(),
});

export type VirtualTryOnApiInput = z.infer<typeof virtualTryOnApiSchema>;
