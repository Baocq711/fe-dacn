import { z } from 'zod';

import {
  slugSchema,
  uuidv7Schema,
} from '@/features/common/schemas/common.schema';

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(255),
  slug: slugSchema.optional(),
  parentId: uuidv7Schema.optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  slug: slugSchema.optional(),
  parentId: uuidv7Schema.optional(),
  isActive: z.boolean().optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
