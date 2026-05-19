import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

export const earnPointsSchema = z.object({
  userId: uuidv7Schema,
  points: z.number().int().min(1),
  referenceType: z.string().min(1).max(255).optional(),
  referenceId: uuidv7Schema.optional(),
  description: z.string().max(1000).optional(),
});

export type EarnPointsInput = z.infer<typeof earnPointsSchema>;

export const redeemPointsSchema = earnPointsSchema;
export type RedeemPointsInput = z.infer<typeof redeemPointsSchema>;

export const refundPointsSchema = z.object({
  userId: uuidv7Schema,
  referenceType: z.string().min(1).max(255),
  referenceId: uuidv7Schema,
});

export type RefundPointsInput = z.infer<typeof refundPointsSchema>;

export const adjustPointsSchema = z.object({
  userId: uuidv7Schema,
  points: z.number().int(),
  description: z.string().max(1000).optional(),
});

export type AdjustPointsInput = z.infer<typeof adjustPointsSchema>;
