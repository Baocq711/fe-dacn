import { z } from 'zod';

export const requestOtpSchema = z.object({
  email: z.email('Email không hợp lệ'),
});

export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
