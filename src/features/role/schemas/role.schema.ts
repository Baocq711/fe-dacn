import { z } from 'zod';

import { uuidv7Schema } from '@/features/common/schemas/common.schema';

export const createRoleSchema = z.object({
  code: z.string().trim().min(1).max(100).toUpperCase(),
  name: z.string().trim().min(1).max(255),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
  permissionIds: z.array(uuidv7Schema).optional(),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export const setRolePermissionsSchema = z.object({
  permissionIds: z.array(uuidv7Schema),
});

export type SetRolePermissionsInput = z.infer<typeof setRolePermissionsSchema>;

export const assignUserRoleSchema = z.object({
  roleId: uuidv7Schema,
});

export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
