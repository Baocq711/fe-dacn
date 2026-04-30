import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const uploadAvatarSchema = z.object({
  avatar: z
    .instanceof(File, { message: 'Vui lòng chọn file ảnh' })
    .refine((file) => file.size <= MAX_FILE_SIZE, 'Dung lượng tối đa 5MB')
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Chỉ chấp nhận ảnh JPG, PNG, GIF hoặc WebP',
    ),
});

export type UploadAvatarInput = z.infer<typeof uploadAvatarSchema>;
