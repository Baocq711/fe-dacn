import { apiRequest } from '@/lib/api/http';
import type {
  ListShipmentsParams,
  Shipment,
  ShipmentDetailResponse,
  ShipmentsListResponse,
  UpdateShipmentStatusPayload,
  UpdateTrackingInfoPayload,
} from '@/features/shipment/types/shipment.types';

export async function getShipmentByOrderId(
  orderId: string,
): Promise<Shipment | null> {
  try {
    const res = await apiRequest<ShipmentDetailResponse>(
      `/shipments/orders/${orderId}`,
    );
    return res.shipment ?? null;
  } catch {
    return null;
  }
}

export async function listShipments(
  params: ListShipmentsParams = {},
): Promise<ShipmentsListResponse> {
  return apiRequest<ShipmentsListResponse>('/shipments/management', {
    query: params,
  });
}

export async function getShipment(
  shipmentId: string,
  params: { includeDeleted?: boolean } = {},
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/id/${shipmentId}`,
    { query: params },
  );
  return res.shipment ?? null;
}

export async function getManagementShipmentByOrderId(
  orderId: string,
  params: { includeDeleted?: boolean } = {},
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/orders/${orderId}`,
    { query: params },
  );
  return res.shipment ?? null;
}

export async function getShipmentByTrackingNumber(
  trackingNumber: string,
  params: { includeDeleted?: boolean } = {},
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/tracking/${trackingNumber}`,
    { query: params },
  );
  return res.shipment ?? null;
}

export async function updateShipmentStatus(
  shipmentId: string,
  payload: UpdateShipmentStatusPayload,
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/id/${shipmentId}/status`,
    { method: 'PATCH', body: payload },
  );
  return res.shipment ?? null;
}

export async function updateTrackingInfo(
  shipmentId: string,
  payload: UpdateTrackingInfoPayload,
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/id/${shipmentId}/tracking`,
    { method: 'PATCH', body: payload },
  );
  return res.shipment ?? null;
}

export async function softDeleteShipment(
  shipmentId: string,
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/id/${shipmentId}`,
    { method: 'DELETE' },
  );
  return res.shipment ?? null;
}

export async function restoreShipment(
  shipmentId: string,
): Promise<Shipment | null> {
  const res = await apiRequest<ShipmentDetailResponse>(
    `/shipments/management/id/${shipmentId}/restore`,
    { method: 'PATCH' },
  );
  return res.shipment ?? null;
}
