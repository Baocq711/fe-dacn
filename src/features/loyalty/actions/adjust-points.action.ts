'use server';

import { z } from 'zod';
import { serverActionApi } from '@/lib/api/server';
import { createFormAction, ok, fail } from '@/lib/actions/safe-action';

const adjustPointsSchema = z.object({
  userId: z.string().min(1, 'User ID không được để trống'),
  points: z.coerce
    .number()
    .int('Điểm phải là số nguyên')
    .refine((v) => v !== 0, 'Điểm điều chỉnh không được bằng 0'),
  description: z.string().min(1, 'Mô tả không được để trống'),
});

export const adjustPointsAction = createFormAction(
  adjustPointsSchema,
  async ({ userId, points, description }) => {
    try {
      await serverActionApi('/api/v1/loyalty/management/adjust', {
        method: 'POST',
        body: { userId, points, description },
      });
      const direction = points > 0 ? 'cộng' : 'trừ';
      return ok(
        `Đã ${direction} ${Math.abs(points)} điểm cho người dùng thành công`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Điều chỉnh điểm thất bại';
      return fail({ message: msg });
    }
  },
);
