import { apiRequest } from '@/lib/api/http';
import type {
  Address,
  AddressDetailResponse,
  AddressListResponse,
  CalculateShippingFeeBody,
  CalculateShippingFeeResponse,
  CreateAddressBody,
  District,
  GetAllProvincesResponse,
  GetDistrictsByProvinceCodeResponse,
  GetProviderLocationCodeResponse,
  GetWardsByDistrictCodeResponse,
  Province,
  ProviderLocationLevel,
  UpdateAddressBody,
  Ward,
} from '@/features/account/types/address.types';

export async function fetchProvinces(): Promise<Province[]> {
  const res = await apiRequest<GetAllProvincesResponse>('/locations/provinces');
  return res.provinces ?? [];
}

export async function fetchDistricts(
  provinceCode: string,
): Promise<District[]> {
  const res = await apiRequest<GetDistrictsByProvinceCodeResponse>(
    `/locations/provinces/${provinceCode}/districts`,
  );
  return res.districts ?? [];
}

export async function fetchWards(districtCode: string): Promise<Ward[]> {
  const res = await apiRequest<GetWardsByDistrictCodeResponse>(
    `/locations/districts/${districtCode}/wards`,
  );
  return res.wards ?? [];
}

export async function fetchProviderLocationCode(
  shippingProviderCode: string,
  level: ProviderLocationLevel,
  internalCode: string,
): Promise<string | null> {
  const res = await apiRequest<GetProviderLocationCodeResponse>(
    `/locations/providers/${shippingProviderCode}/${level}/${internalCode}`,
  );
  return res.providerLocationCode ?? null;
}

export async function fetchAddresses(): Promise<Address[]> {
  const res = await apiRequest<AddressListResponse>('/addresses');
  return res.addresses ?? [];
}

export async function fetchAddressById(
  addressId: string,
): Promise<Address | null> {
  try {
    const res = await apiRequest<AddressDetailResponse>(
      `/addresses/${addressId}`,
    );
    return res.address ?? null;
  } catch {
    return null;
  }
}

export async function createAddress(
  payload: CreateAddressBody,
): Promise<Address> {
  const res = await apiRequest<AddressDetailResponse>('/addresses', {
    method: 'POST',
    body: payload,
  });
  if (!res.address) {
    throw new Error('createAddress: server did not return address');
  }
  return res.address;
}

export async function updateAddress(
  addressId: string,
  payload: UpdateAddressBody,
): Promise<Address> {
  const res = await apiRequest<AddressDetailResponse>(
    `/addresses/${addressId}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  if (!res.address) {
    throw new Error('updateAddress: server did not return address');
  }
  return res.address;
}

export async function deleteAddress(addressId: string): Promise<void> {
  await apiRequest<void>(`/addresses/${addressId}`, { method: 'DELETE' });
}

export async function calculateShippingFee(
  payload: CalculateShippingFeeBody,
): Promise<number> {
  // Doc khai báo GET với JSON body, nhưng fetch chuẩn không cho phép body trong GET.
  // Truyền qua query string để tương thích — backend đã trim và validate omitempty.
  const res = await apiRequest<CalculateShippingFeeResponse>('/shipment/fee', {
    query: payload,
  });
  return res.shippingFee ?? 0;
}
