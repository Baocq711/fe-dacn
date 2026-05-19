import { z } from 'zod';

export const uploadImagesSchema = z.object({
  folder: z.enum(['products', 'variants']),
  files: z.array(z.instanceof(File)).min(1).max(10),
});

export type UploadImagesInput = z.infer<typeof uploadImagesSchema>;

export const deleteImagesSchema = z.object({
  objectKeys: z.array(z.string().min(1)).min(1),
});

export type DeleteImagesInput = z.infer<typeof deleteImagesSchema>;
