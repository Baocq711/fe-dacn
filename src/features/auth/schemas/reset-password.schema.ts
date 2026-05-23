import { z } from 'zod';

export const resetPasswordSchema = z
  .object({
    email: z.email('Email không hợp lệ'),
    otp: z
      .string()
      .length(6, 'OTP phải có 6 ký tự')
      .regex(/^\d{6}$/, 'OTP chỉ chứa chữ số'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .max(100, 'Mật khẩu quá dài')
      .regex(/[A-Z]/, 'Mật khẩu phải chứa chữ in hoa')
      .regex(/[a-z]/, 'Mật khẩu phải chứa chữ thường')
      .regex(/\d/, 'Mật khẩu phải chứa số')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Mật khẩu phải chứa ký tự đặc biệt'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
