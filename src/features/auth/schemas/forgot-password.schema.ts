import { z } from 'zod';

export const forgotPasswordSchema = z.object({
  email: z.email('Email không hợp lệ'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
