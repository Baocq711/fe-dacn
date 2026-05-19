import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

const labelField = z
  .string()
  .trim()
  .min(1, 'Nhãn địa chỉ không được để trống')
  .max(50, 'Nhãn địa chỉ tối đa 50 ký tự');

const nameField = z
  .string()
  .trim()
  .min(1, 'Tên người nhận không được để trống')
  .max(255, 'Tên người nhận quá dài');

const phoneField = z
  .string()
  .trim()
  .min(8, 'Số điện thoại quá ngắn')
  .max(20, 'Số điện thoại quá dài')
  .refine((val) => isValidPhoneNumber(val), 'Số điện thoại không hợp lệ');

const provinceCodeField = z
  .string()
  .trim()
  .min(1, 'Vui lòng chọn tỉnh/thành phố')
  .max(32);

const districtCodeField = z
  .string()
  .trim()
  .min(1, 'Vui lòng chọn quận/huyện')
  .max(32);

const wardCodeField = z
  .string()
  .trim()
  .min(1, 'Vui lòng chọn phường/xã')
  .max(32);

const detailField = z
  .string()
  .trim()
  .min(1, 'Địa chỉ chi tiết không được để trống')
  .max(500, 'Địa chỉ chi tiết tối đa 500 ký tự');

export const createAddressSchema = z.object({
  label: labelField.optional(),
  name: nameField,
  phone: phoneField,
  provinceCode: provinceCodeField,
  districtCode: districtCodeField,
  wardCode: wardCodeField,
  detail: detailField,
  isDefaultShipping: z.boolean().optional(),
  isDefaultBilling: z.boolean().optional(),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;

export const updateAddressSchema = z.object({
  addressId: z.string().min(1, 'Thiếu mã địa chỉ'),
  label: labelField.optional().or(z.literal('')),
  name: nameField.optional().or(z.literal('')),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => !val || isValidPhoneNumber(val),
      'Số điện thoại không hợp lệ',
    )
    .optional()
    .or(z.literal('')),
  provinceCode: z.string().trim().max(32).optional().or(z.literal('')),
  districtCode: z.string().trim().max(32).optional().or(z.literal('')),
  wardCode: z.string().trim().max(32).optional().or(z.literal('')),
  detail: z
    .string()
    .trim()
    .max(500, 'Địa chỉ chi tiết tối đa 500 ký tự')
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

export const calculateShippingFeeSchema = z.object({
  provinceCode: z.string().trim().optional(),
  districtCode: z.string().trim().min(1),
  wardCode: z.string().trim().min(1),
});

export type CalculateShippingFeeInput = z.infer<
  typeof calculateShippingFeeSchema
>;
