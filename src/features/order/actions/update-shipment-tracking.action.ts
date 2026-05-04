'use server';

import { serverActionApi } from '@/lib/api/server';
import { ok, fail } from '@/lib/actions/safe-action';
import type { ActionState } from '@/lib/actions/safe-action';
import type { Shipment } from '@/features/order/types/order.types';

export async function updateShipmentTrackingAction(
  shipmentId: string,
  carrier: string,
  trackingNumber: string,
): Promise<ActionState<Shipment>> {
  if (!shipmentId || !carrier || !trackingNumber) {
    return fail({ message: 'Thiếu thông tin vận chuyển', statusCode: 400 });
  }

  try {
    const res = await serverActionApi<{ shipment: Shipment }>(
      `/api/v1/shipments/management/id/${shipmentId}/tracking`,
      { method: 'PATCH', body: { carrier, trackingNumber } },
    );
    if (!res.data) {
      return fail({
        statusCode: 500,
        message: 'Không nhận được dữ liệu vận chuyển sau khi cập nhật',
      });
    }
    return ok('Cập nhật thông tin vận chuyển thành công', res.data.shipment);
  } catch (e: unknown) {
    const err = e as { message?: string };
    return fail({
      message: err?.message ?? 'Không thể cập nhật thông tin vận chuyển',
      statusCode: 500,
    });
  }
}
