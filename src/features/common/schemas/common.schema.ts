import { z } from 'zod';

import {
  GENDER_VALUES,
  ORDER_STATUS_VALUES,
  ORDER_TYPE_VALUES,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
  SHIPMENT_STATUS_VALUES,
} from '@/features/common/types/enums';

const UUID_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const E164_REGEX = /^\+?[1-9]\d{1,14}$/;

export const uuidv7Schema = z
  .string()
  .regex(UUID_V7_REGEX, 'ID phải có dạng UUID v7');

export const slugSchema = z
  .string()
  .min(1)
  .max(255)
  .regex(SLUG_REGEX, 'Slug chỉ chứa ký tự thường, số và dấu gạch ngang');

export const e164Schema = z
  .string()
  .min(8)
  .max(20)
  .regex(E164_REGEX, 'Số điện thoại không hợp lệ');

export const paginationQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
  order: z.union([z.literal(0), z.literal(1)]).optional(),
  search: z.string().max(255).trim().optional(),
  createdFrom: z.string().trim().optional(),
  createdTo: z.string().trim().optional(),
  orderBy: z.string().trim().optional(),
});

export type PaginationQueryInput = z.infer<typeof paginationQuerySchema>;

export const shipmentAddressBodySchema = z.object({
  name: z.string().trim().min(1).max(255),
  phone: z.string().trim().min(8).max(20),
  provinceCode: z.string().trim().max(32),
  districtCode: z.string().trim().max(32),
  wardCode: z.string().trim().max(32),
  detail: z.string().trim().min(1).max(500),
});

export type ShipmentAddressBodyInput = z.infer<
  typeof shipmentAddressBodySchema
>;

export const orderStatusSchema = z.enum(
  ORDER_STATUS_VALUES as unknown as [string, ...string[]],
);

export const orderTypeSchema = z.enum(
  ORDER_TYPE_VALUES as unknown as [string, ...string[]],
);

export const paymentMethodSchema = z.enum(
  PAYMENT_METHOD_VALUES as unknown as [string, ...string[]],
);

export const paymentStatusSchema = z.enum(
  PAYMENT_STATUS_VALUES as unknown as [string, ...string[]],
);

export const shipmentStatusSchema = z.enum(
  SHIPMENT_STATUS_VALUES as unknown as [string, ...string[]],
);

export const genderSchema = z.enum(
  GENDER_VALUES as unknown as [string, ...string[]],
);
