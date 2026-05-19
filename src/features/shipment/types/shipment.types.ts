import type { PaginationResponse } from '@/features/common/types/api.types';
import type { ShipmentStatus } from '@/features/common/types/enums';

export type { ShipmentStatus };

export interface Shipment {
  shipmentId: string;
  orderId: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  status: ShipmentStatus;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface ShipmentDetailResponse {
  shipment: Shipment | null;
}

export interface ShipmentsListResponse {
  shipments: Shipment[];
  pagination: PaginationResponse;
}

export interface UpdateShipmentStatusPayload {
  status: ShipmentStatus;
  carrier?: string;
  trackingNumber?: string;
}

export interface UpdateTrackingInfoPayload {
  carrier: string;
  trackingNumber: string;
}

export interface ListShipmentsParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  orderBy?: 'createdAt' | 'updatedAt' | 'status';
  status?: ShipmentStatus;
  orderId?: string;
  carrier?: string;
  includeDeleted?: boolean;
}
