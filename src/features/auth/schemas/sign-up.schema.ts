// src/features/auth/schemas/sign-up.schema.ts
import { z } from 'zod';

/**
 * Schema bước 1 — form đăng ký (gửi OTP).
 * Dùng trên SignUpForm: email, password, confirmPassword, fullName.
 */
export const signUpFormSchema = z
  .object({
    email: z.email('Email không hợp lệ'),
    password: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .max(100, 'Mật khẩu quá dài'),
    confirmPassword: z
      .string()
      .min(8, 'Xác nhận mật khẩu phải có ít nhất 8 ký tự')
      .max(100, 'Xác nhận mật khẩu quá dài'),
    fullName: z
      .string()
      .trim()
      .min(2, 'Họ tên phải có ít nhất 2 ký tự')
      .max(100, 'Họ tên quá dài'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  });

export type SignUpFormInput = z.infer<typeof signUpFormSchema>;

/**
 * Schema gửi lên backend khi đăng ký — POST /api/v1/auth/sign-up
 * Fields: email, password, name, otp
 */
export const signUpSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .max(100, 'Mật khẩu quá dài'),
  name: z
    .string()
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên quá dài'),
  otp: z.string().length(6, 'Mã OTP phải gồm 6 ký tự'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
