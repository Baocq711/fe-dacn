'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import type {
  CreateProductPayload,
  ProductDetailResponse,
} from '@/features/product/types/product.types';

interface CreateProductResult {
  productId: string;
}

export async function createProductAction(
  payload: CreateProductPayload,
): Promise<ActionState<CreateProductResult>> {
  try {
    const response = await serverActionApi<ProductDetailResponse>(
      '/api/v1/products',
      { method: 'POST', body: payload },
    );

    const productId = response.data?.product?.productId;
    if (!productId) {
      return fail({ message: 'Không lấy được ID sản phẩm vừa tạo' });
    }

    return ok('Tạo sản phẩm thành công', { productId });
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Tạo sản phẩm thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
