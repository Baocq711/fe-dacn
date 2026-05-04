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
    return ok('Đã đánh dấu thanh toán thành công', res.payment);
  } catch (e: unknown) {
    const err = e as { message?: string };
    return fail({
      message: err?.message ?? 'Không thể cập nhật trạng thái thanh toán',
      statusCode: 500,
    });
  }
}
