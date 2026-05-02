import { z } from 'zod';

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const personImageSchema = z.object({
  personImage: z
    .instanceof(File, { message: 'Vui lòng chọn file ảnh' })
    .refine((file) => file.size > 0, 'File không được rỗng')
    .refine((file) => file.size <= MAX_FILE_SIZE, 'Dung lượng tối đa 8MB')
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Chỉ chấp nhận ảnh JPG, PNG, GIF hoặc WebP',
    ),
});

export type PersonImageInput = z.infer<typeof personImageSchema>;
