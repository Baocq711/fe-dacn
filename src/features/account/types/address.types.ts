export interface Province {
  code: string;
  name: string;
}

export interface District {
  code: string;
  name: string;
  provinceCode?: string;
}

export interface Ward {
  code: string;
  name: string;
  districtCode?: string;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface AddressListResponse {
  addresses: Address[];
}
