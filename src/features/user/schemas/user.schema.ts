import { z } from 'zod';

import {
  e164Schema,
  genderSchema,
} from '@/features/common/schemas/common.schema';

export const updateMeSchema = z.object({
  name: z.string().trim().min(1).optional(),
  phone: e164Schema.optional(),
  dateOfBirth: z.string().trim().min(1).optional(),
  gender: genderSchema.optional(),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
