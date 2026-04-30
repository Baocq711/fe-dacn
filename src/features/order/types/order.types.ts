export interface CreateOrderRequest {
  cartId: string;
  orderItems: { variantId: string; quantity: number }[];
  shipmentAddress: {
    name: string;
    phone: string;
    provinceCode: string;
    districtCode: string;
    wardCode: string;
    detail: string;
  };
  paymentMethod: 'COD' | 'BANK_TRANSFER' | 'CREDIT_CARD' | 'E_WALLET';
  voucherCode?: string;
  usedPoint?: number;
  note?: string;
}

export interface Order {
  orderId: string;
}

export interface CreateOrderResponse {
  order: Order;
}

