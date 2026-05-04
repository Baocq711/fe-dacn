'use server';

import { serverActionApi } from '@/lib/api/server';
import { ok, fail } from '@/lib/actions/safe-action';
import type { ActionState } from '@/lib/actions/safe-action';
import type { Payment } from '@/features/order/types/order.types';

export async function markPaymentPaidAction(
  paymentId: string,
): Promise<ActionState<Payment>> {
  if (!paymentId) {
    return fail({ message: 'Thiếu mã thanh toán', statusCode: 400 });
  }

  try {
    const res = await serverActionApi<{ payment: Payment }>(
      `/api/v1/payments/management/id/${paymentId}/status`,
      { method: 'PATCH', body: { status: 'paid' } },
    );

    if (!res.data) {
      return fail({
        statusCode: 500,
        message: 'Không nhận được dữ liệu thanh toán sau khi cập nhật',
      });
    }

    return ok('Đã đánh dấu thanh toán thành công', res.data.payment);
  } catch (e: unknown) {
    const err = e as { message?: string };
    return fail({
      message: err?.message ?? 'Không thể cập nhật trạng thái thanh toán',
      statusCode: 500,
    });
  }
}
