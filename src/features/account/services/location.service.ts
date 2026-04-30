import { clientApi } from '@/lib/api/client';
import type {
  Address,
  AddressListResponse,
  District,
  Province,
  Ward,
} from '../types/address.types';

interface ProvincesResponse {
  provinces: Province[];
}

interface DistrictsResponse {
  districts: District[];
}

interface WardsResponse {
  wards: Ward[];
}

export async function fetchProvinces(): Promise<Province[]> {
  const response = await clientApi<ProvincesResponse>(
    '/api/v1/addresses/provinces',
  );
  return response.data?.provinces ?? [];
}

export async function fetchDistricts(
  provinceCode: string,
): Promise<District[]> {
  const response = await clientApi<DistrictsResponse>(
    `/api/v1/addresses/provinces/${provinceCode}/districts`,
  );
  return response.data?.districts ?? [];
}

export async function fetchWards(districtCode: string): Promise<Ward[]> {
  const response = await clientApi<WardsResponse>(
    `/api/v1/addresses/districts/${districtCode}/wards`,
  );
  return response.data?.wards ?? [];
}

export async function fetchAddresses(): Promise<Address[]> {
  try {
    const response = await clientApi<AddressListResponse>('/api/v1/addresses');
    return response.data?.addresses ?? [];
  } catch {
    return [];
  }
}
