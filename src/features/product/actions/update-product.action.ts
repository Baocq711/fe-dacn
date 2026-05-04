'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import type {
  ProductDetailResponse,
  UpdateProductPayload,
} from '@/features/product/types/product.types';

export async function updateProductAction(
  productId: string,
  payload: UpdateProductPayload,
): Promise<ActionState<null>> {
  try {
    await serverActionApi<ProductDetailResponse>(
      `/api/v1/products/id/${productId}`,
      { method: 'PATCH', body: payload },
    );
    return ok('Cập nhật sản phẩm thành công');
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Cập nhật sản phẩm thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
