export interface Province {
  code: string;
  name: string;
  nameEn?: string;
  fullName?: string;
  codeName?: string;
}

export interface District {
  code: string;
  provinceCode?: string;
  name: string;
  nameEn?: string;
  fullName?: string;
  codeName?: string;
}

export interface Ward {
  code: string;
  districtCode?: string;
  name: string;
  nameEn?: string;
  fullName?: string;
  codeName?: string;
}

export interface Address {
  addressId: string;
  userId?: string;
  label?: string | null;
  name: string;
  phone: string;
  provinceCode: string;
  provinceName?: string;
  districtCode: string;
  districtName?: string;
  wardCode: string;
  wardName?: string;
  detail: string;
  isDefaultShipping?: boolean;
  isDefaultBilling?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface GetAllProvincesResponse {
  provinces: Province[];
}

export interface GetDistrictsByProvinceCodeResponse {
  districts: District[];
}

export interface GetWardsByDistrictCodeResponse {
  wards: Ward[];
}

export interface GetProviderLocationCodeResponse {
  providerLocationCode?: string;
}

export interface AddressListResponse {
  addresses: Address[];
}

export interface AddressDetailResponse {
  address: Address | null;
}

export interface CreateAddressBody {
  label?: string | null;
  name: string;
  phone: string;
  provinceCode: string;
  districtCode: string;
  wardCode: string;
  detail: string;
  isDefaultShipping?: boolean;
  isDefaultBilling?: boolean;
}

export type UpdateAddressBody = Partial<CreateAddressBody>;

export interface CalculateShippingFeeBody {
  provinceCode?: string;
  districtCode: string;
  wardCode: string;
}

export interface CalculateShippingFeeResponse {
  shippingFee: number;
}

export type ProviderLocationLevel = 'province' | 'district' | 'ward';
