import { z } from 'zod';

export const createPermissionSchema = z.object({
  resource: z.string().trim().min(1).max(100).toLowerCase(),
  action: z.string().trim().min(1).max(100).toLowerCase(),
  name: z.string().trim().min(1).max(255),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export type CreatePermissionInput = z.infer<typeof createPermissionSchema>;

export const updatePermissionSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export type UpdatePermissionInput = z.infer<typeof updatePermissionSchema>;
