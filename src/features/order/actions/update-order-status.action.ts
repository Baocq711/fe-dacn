'use server';

import { serverActionApi } from '@/lib/api/server';
import { ok, fail } from '@/lib/actions/safe-action';
import type { ActionState } from '@/lib/actions/safe-action';
import type { Order } from '@/features/order/types/order.types';

export async function updateOrderStatusAction(
  orderId: string,
  status: string,
  reason?: string,
): Promise<ActionState<Order>> {
  if (!orderId || !status) {
    return fail({ message: 'Thiếu thông tin bắt buộc', statusCode: 400 });
  }

  try {
    const res = await serverActionApi<{ order: Order }>(
      `/api/v1/orders/management/id/${orderId}/status`,
      { method: 'PATCH', body: { status, ...(reason ? { reason } : {}) } },
    );
    if (!res.data) {
      return fail({
        statusCode: 500,
        message: 'Không nhận được dữ liệu đơn hàng sau khi cập nhật',
      });
    }
    return ok('Cập nhật trạng thái thành công', res.data.order);
  } catch (e: unknown) {
    const err = e as { message?: string };
    return fail({
      message: err?.message ?? 'Không thể cập nhật trạng thái đơn hàng',
      statusCode: 500,
    });
  }
}
