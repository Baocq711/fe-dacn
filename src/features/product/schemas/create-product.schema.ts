import { z } from 'zod';

export const createProductSchema = z.object({
  name: z
    .string()
    .min(2, 'Tên sản phẩm tối thiểu 2 ký tự')
    .max(200, 'Tên sản phẩm tối đa 200 ký tự'),
  description: z.string().optional(),
  basePrice: z.coerce
    .number({ error: 'Giá không hợp lệ' })
    .min(0, 'Giá phải >= 0'),
  categoryId: z.string().optional(),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
