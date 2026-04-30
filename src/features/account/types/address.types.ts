export interface Address {
  addressId: string;
  userId: string;
  label: string;
  name: string;
  phone: string;
  provinceCode: string;
  districtCode: string;
  wardCode: string;
  detail: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressListResponse {
  addresses: Address[];
}

export interface Province {
  code: string;
  name: string;
}

export interface District {
  code: string;
  name: string;
}

export interface Ward {
  code: string;
  name: string;
}
