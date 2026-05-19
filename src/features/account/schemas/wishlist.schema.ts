import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

export const wishlistPayloadSchema = z.object({
  productIds: z.array(uuidv7Schema).min(1, 'Cần ít nhất một sản phẩm'),
});

export type WishlistPayloadInput = z.infer<typeof wishlistPayloadSchema>;
