import { apiRequest } from '@/lib/api/http';
import type {
  Address,
  AddressListResponse,
  District,
  Province,
  Ward,
} from '@/features/account/types/address.types';

export async function fetchProvinces(): Promise<Province[]> {
  const res = await apiRequest<{ provinces: Province[] }>(
    '/locations/provinces',
  );
  return res.provinces ?? [];
}

export async function fetchDistricts(
  provinceCode: string,
): Promise<District[]> {
  const res = await apiRequest<{ districts: District[] }>(
    `/locations/provinces/${provinceCode}/districts`,
  );
  return res.districts ?? [];
}

export async function fetchWards(districtCode: string): Promise<Ward[]> {
  const res = await apiRequest<{ wards: Ward[] }>(
    `/locations/districts/${districtCode}/wards`,
  );
  return res.wards ?? [];
}

export async function fetchAddresses(): Promise<Address[]> {
  const res = await apiRequest<AddressListResponse>('/addresses');
  return res.addresses ?? [];
}

export async function createAddress(
  payload: Omit<Address, 'addressId'>,
): Promise<Address> {
  const res = await apiRequest<{ address: Address }>('/addresses', {
    method: 'POST',
    body: payload,
  });
  return res.address;
}

export async function updateAddress(
  addressId: string,
  payload: Partial<Omit<Address, 'addressId' | 'userId'>>,
): Promise<Address> {
  const res = await apiRequest<{ address: Address }>(
    `/addresses/${addressId}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  return res.address;
}

export async function deleteAddress(addressId: string): Promise<void> {
  await apiRequest<void>(`/addresses/${addressId}`, { method: 'DELETE' });
}
