import { z } from 'zod';

export const signInSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .max(100, 'Mật khẩu quá dài'),
});

export type SignInInput = z.infer<typeof signInSchema>;
