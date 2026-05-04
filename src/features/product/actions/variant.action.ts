'use server';

import { type ActionState, fail, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import type { Variant } from '@/features/product/types/product.types';

interface CreateVariantPayload {
  sku: string;
  name: string;
  price: number;
  images?: string[];
  attributes?: Record<string, string>;
  stock?: number;
  lowStockThreshold?: number;
  allowPreOrder?: boolean;
}

interface CreateVariantResult {
  variantId: string;
}

export async function createVariantAction(
  productId: string,
  payload: CreateVariantPayload,
): Promise<ActionState<CreateVariantResult>> {
  try {
    const response = await serverActionApi<{ variant: Variant }>(
      `/api/v1/products/id/${productId}/variants`,
      { method: 'POST', body: payload },
    );
    const variantId = response.data?.variant?.variantId;
    if (!variantId) {
      return fail({ message: 'Không lấy được ID biến thể vừa tạo' });
    }
    return ok('Tạo biến thể thành công', { variantId });
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Tạo biến thể thất bại',
      statusCode: apiError.statusCode,
    });
  }
}

export async function updateVariantAction(
  variantId: string,
  payload: Partial<CreateVariantPayload> & { isActive?: boolean },
): Promise<ActionState<null>> {
  try {
    await serverActionApi<{ variant: Variant }>(
      `/api/v1/variants/id/${variantId}`,
      { method: 'PATCH', body: payload },
    );
    return ok('Cập nhật biến thể thành công');
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Cập nhật biến thể thất bại',
      statusCode: apiError.statusCode,
    });
  }
}

export async function deleteVariantAction(
  variantId: string,
): Promise<ActionState<null>> {
  try {
    await serverActionApi<void>(`/api/v1/variants/id/${variantId}`, {
      method: 'DELETE',
    });
    return ok('Xóa biến thể thành công');
  } catch (error) {
    const apiError = toApiClientError(error);
    return fail({
      message: apiError.message || 'Xóa biến thể thất bại',
      statusCode: apiError.statusCode,
    });
  }
}
