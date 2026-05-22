import { z } from 'zod';

import {
  ITEM_CONDITION_VALUES,
  REFUND_METHOD_VALUES,
  RETURN_REASON_CODE_VALUES,
} from '@/features/return/types/return.types';

export const createReturnRequestItemSchema = z.object({
  orderItemId: z.string().min(1, 'Thiếu mã sản phẩm trong đơn'),
  quantity: z.number().int().min(1, 'Số lượng phải ít nhất là 1'),
  itemCondition: z.enum(ITEM_CONDITION_VALUES, {
    message: 'Tình trạng sản phẩm không hợp lệ',
  }),
});

export const createReturnRequestSchema = z.object({
  orderId: z.string().min(1, 'Vui lòng chọn đơn hàng'),
  reasonCode: z.enum(RETURN_REASON_CODE_VALUES, {
    message: 'Vui lòng chọn lý do hoàn trả',
  }),
  reasonText: z
    .string()
    .min(1, 'Vui lòng mô tả lý do')
    .max(2000, 'Mô tả tối đa 2000 ký tự')
    .optional(),
  photos: z.array(z.string().url('Ảnh không hợp lệ')).optional(),
  refundMethod: z.enum(REFUND_METHOD_VALUES, {
    message: 'Vui lòng chọn hình thức hoàn tiền',
  }),
  items: z
    .array(createReturnRequestItemSchema)
    .min(1, 'Vui lòng chọn ít nhất 1 sản phẩm'),
});

export type CreateReturnRequestInput = z.infer<typeof createReturnRequestSchema>;

export const adminActionSchema = z.object({
  adminNote: z
    .string()
    .min(1, 'Ghi chú không được để trống')
    .max(2000, 'Ghi chú tối đa 2000 ký tự')
    .optional(),
});

export type AdminActionInput = z.infer<typeof adminActionSchema>;
