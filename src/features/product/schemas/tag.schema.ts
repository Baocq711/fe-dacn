import { z } from 'zod';

export const createTagSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().min(1).optional(),
  icon: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;

export const updateTagSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().min(1).optional(),
  icon: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateTagInput = z.infer<typeof updateTagSchema>;
