import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

export const createAddressSchema = z.object({
  label: z
    .string()
    .min(1, 'Nhãn địa chỉ không được để trống')
    .max(50, 'Nhãn địa chỉ tối đa 50 ký tự'),
  name: z
    .string()
    .min(1, 'Tên người nhận không được để trống')
    .max(100, 'Tên người nhận quá dài'),
  phone: z
    .string()
    .min(1, 'Số điện thoại không được để trống')
    .refine((val) => isValidPhoneNumber(val), 'Số điện thoại không hợp lệ'),
  provinceCode: z.string().min(1, 'Vui lòng chọn tỉnh/thành phố'),
  districtCode: z.string().min(1, 'Vui lòng chọn quận/huyện'),
  wardCode: z.string().min(1, 'Vui lòng chọn phường/xã'),
  detail: z
    .string()
    .min(1, 'Địa chỉ chi tiết không được để trống')
    .max(255, 'Địa chỉ chi tiết tối đa 255 ký tự'),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;

export const updateAddressSchema = z.object({
  addressId: z.string().min(1, 'Thiếu mã địa chỉ'),
  label: z
    .string()
    .min(1, 'Nhãn địa chỉ không được để trống')
    .max(50, 'Nhãn địa chỉ tối đa 50 ký tự')
    .optional()
    .or(z.literal('')),
  name: z
    .string()
    .min(1, 'Tên người nhận không được để trống')
    .max(100, 'Tên người nhận quá dài')
    .optional()
    .or(z.literal('')),
  phone: z
    .string()
    .refine(
      (val) => !val || isValidPhoneNumber(val),
      'Số điện thoại không hợp lệ',
    )
    .optional()
    .or(z.literal('')),
  provinceCode: z.string().optional().or(z.literal('')),
  districtCode: z.string().optional().or(z.literal('')),
  wardCode: z.string().optional().or(z.literal('')),
  detail: z
    .string()
    .max(255, 'Địa chỉ chi tiết tối đa 255 ký tự')
    .optional()
    .or(z.literal('')),
  isDefaultShipping: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  isDefaultBilling: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
});

export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
