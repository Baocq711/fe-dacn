import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(1, 'Tên không được để trống')
    .max(100, 'Tên quá dài')
    .optional(),
  phone: z
    .string()
    .refine(
      (val) => !val || isValidPhoneNumber(val),
      'Số điện thoại không hợp lệ',
    )
    .optional()
    .or(z.literal('')),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày sinh phải có định dạng YYYY-MM-DD')
    .optional()
    .or(z.literal('')),
  gender: z
    .enum(['male', 'female'], {
      message: 'Giới tính không hợp lệ',
    })
    .optional()
    .or(z.literal('')),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
