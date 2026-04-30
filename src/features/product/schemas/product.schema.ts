import { z } from 'zod';

export const productSchema = z.object({
  title: z.string().min(1, 'Product title is required'),
  brand: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

