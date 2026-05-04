import { z } from 'zod';

export const returnOrderItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1, 'Số lượng phải ít nhất là 1'),
});

export const createReturnSchema = z.object({
  parentOrderId: z.string().min(1, 'Vui lòng chọn đơn hàng'),
  reason: z.string().min(3, 'Lý do hoàn trả tối thiểu 3 ký tự').max(500),
  note: z.string().max(500).optional(),
  returnOrderItems: z
    .array(returnOrderItemSchema)
    .min(1, 'Vui lòng chọn ít nhất 1 sản phẩm'),
  shipmentAddress: z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
    provinceCode: z.string().min(1),
    districtCode: z.string().min(1),
    wardCode: z.string().min(1),
    detail: z.string().min(1),
  }),
});

export type CreateReturnInput = z.infer<typeof createReturnSchema>;
