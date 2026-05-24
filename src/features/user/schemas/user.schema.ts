import { z } from 'zod';

import {
  e164Schema,
  genderSchema,
  uuidv7Schema,
} from '@/features/common/schemas/common.schema';

export const updateMeSchema = z.object({
  name: z.string().trim().min(1).optional(),
  phone: e164Schema.optional(),
  dateOfBirth: z.string().trim().min(1).optional(),
  gender: genderSchema.optional(),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;

export const adminCreateUserSchema = z.object({
  email: z.email().trim(),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
  roleId: uuidv7Schema,
  name: z.string().trim().min(1).optional(),
  phone: e164Schema.optional(),
  dateOfBirth: z.string().trim().min(1).optional(),
  gender: genderSchema.optional(),
  emailVerified: z.boolean().optional(),
  phoneVerified: z.boolean().optional(),
});

export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
