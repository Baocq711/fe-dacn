'use server';

import { revalidatePath } from 'next/cache';

import { createFormAction, ok } from '@/lib/actions/safe-action';
import { serverActionApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import {
  createAddressSchema,
  updateAddressSchema,
} from '../schemas/address.schema';
import type { Address } from '../types/address.types';

interface AddressResponse {
  address: Address;
}

export const createAddressAction = createFormAction(
  createAddressSchema,
  async (input) => {
    const response = await serverActionApi<AddressResponse>(
      '/api/v1/addresses',
      {
        method: 'POST',
        body: input,
      },
    );

    revalidatePath('/account');

    return ok(
      response.message || 'Thêm địa chỉ thành công',
      response.data?.address,
    );
  },
);

export const updateAddressAction = createFormAction(
  updateAddressSchema,
  async (input) => {
    const { addressId, ...fields } = input;

    const body: Record<string, unknown> = {};
    if (fields.label) body.label = fields.label;
    if (fields.name) body.name = fields.name;
    if (fields.phone) body.phone = fields.phone;
    if (fields.provinceCode) body.provinceCode = fields.provinceCode;
    if (fields.districtCode) body.districtCode = fields.districtCode;
    if (fields.wardCode) body.wardCode = fields.wardCode;
    if (fields.detail) body.detail = fields.detail;
    if (fields.isDefaultShipping !== undefined)
      body.isDefaultShipping = fields.isDefaultShipping;
    if (fields.isDefaultBilling !== undefined)
      body.isDefaultBilling = fields.isDefaultBilling;

    const response = await serverActionApi<AddressResponse>(
      `/api/v1/addresses/${addressId}`,
      {
        method: 'PATCH',
        body,
      },
    );

    revalidatePath('/account');

    return ok(
      response.message || 'Cập nhật địa chỉ thành công',
      response.data?.address,
    );
  },
);

export async function deleteAddressAction(
  addressId: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    await serverActionApi(`/api/v1/addresses/${addressId}`, {
      method: 'DELETE',
    });

    revalidatePath('/account');

    return { ok: true, message: 'Xóa địa chỉ thành công' };
  } catch (error) {
    const apiError = toApiClientError(error);
    return { ok: false, message: apiError.message };
  }
}
