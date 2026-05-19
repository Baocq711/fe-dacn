import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

export const createReviewSchema = z.object({
  orderId: uuidv7Schema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1).optional(),
  images: z.array(z.string().url()).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export const moderateReviewSchema = z.object({
  approved: z.boolean(),
  reason: z.string().min(1).optional(),
});

export type ModerateReviewInput = z.infer<typeof moderateReviewSchema>;
