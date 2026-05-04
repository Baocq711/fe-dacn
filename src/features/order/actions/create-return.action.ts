'use server';

import { serverActionApi } from '@/lib/api/server';
import { ok, fail } from '@/lib/actions/safe-action';
import type { ActionState } from '@/lib/actions/safe-action';
import type { CreateReturnInput } from '../schemas/create-return.schema';
import { createReturnSchema } from '../schemas/create-return.schema';

export async function createReturnAction(
  input: CreateReturnInput,
): Promise<ActionState> {
  const parsed = createReturnSchema.safeParse(input);
  if (!parsed.success) {
    return fail({
      message: parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ',
      statusCode: 422,
    });
  }

  const { parentOrderId, reason, note, returnOrderItems, shipmentAddress } =
    parsed.data;

  await serverActionApi(`/api/v1/orders/id/${parentOrderId}/return`, {
    method: 'POST',
    body: { reason, note, returnOrderItems, shipmentAddress },
  });

  return ok('Yêu cầu hoàn trả đã được gửi thành công');
}
