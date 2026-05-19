import { z } from 'zod';

import { shipmentStatusSchema } from '@/features/common/schemas/common.schema';

export const updateShipmentStatusSchema = z.object({
  status: shipmentStatusSchema,
  carrier: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
});

export type UpdateShipmentStatusInput = z.infer<
  typeof updateShipmentStatusSchema
>;

export const updateTrackingInfoSchema = z.object({
  carrier: z.string().trim().min(1).max(100),
  trackingNumber: z.string().trim().min(1).max(100),
});

export type UpdateTrackingInfoInput = z.infer<typeof updateTrackingInfoSchema>;
