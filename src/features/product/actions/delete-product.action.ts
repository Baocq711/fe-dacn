'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';

export async function deleteProductAction(
  productId: string,
): Promise<ActionState<void>> {
  try {
    await serverActionApi(`/api/v1/products/id/${productId}`, {
      method: 'DELETE',
    });
    return ok('Đã xóa sản phẩm');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Xóa sản phẩm thất bại';
    return fail({ message: msg });
  }
}
