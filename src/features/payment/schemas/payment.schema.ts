import { z } from 'zod';

import { paymentMethodSchema } from '@/features/common/schemas/common.schema';

export const createPaymentUrlSchema = z.object({
  locale: z.enum(['vn', 'en']),
  returnUrl: z.string().url().optional(),
});

export type CreatePaymentUrlInput = z.infer<typeof createPaymentUrlSchema>;

export const retryPaymentSchema = z.object({
  paymentMethod: paymentMethodSchema.optional(),
});

export type RetryPaymentInput = z.infer<typeof retryPaymentSchema>;

export const refundPaymentSchema = z.object({
  reason: z.string().trim().min(1).max(1000),
  amount: z.number().int().positive().optional(),
});

export type RefundPaymentInput = z.infer<typeof refundPaymentSchema>;
