import { apiRequest } from '@/lib/api/http';
import type {
  CreatePermissionPayload,
  PermissionDetailResponse,
  PermissionListParams,
  PermissionListResponse,
  UpdatePermissionPayload,
} from '@/features/role/types/role.types';

export async function listPermissions(
  params: PermissionListParams = {},
): Promise<PermissionListResponse> {
  return apiRequest<PermissionListResponse>('/management/permissions', {
    query: params,
  });
}

export async function getPermission(
  permissionId: string,
): Promise<PermissionDetailResponse> {
  return apiRequest<PermissionDetailResponse>(
    `/management/permissions/id/${permissionId}`,
  );
}

export async function createPermission(
  payload: CreatePermissionPayload,
): Promise<PermissionDetailResponse> {
  return apiRequest<PermissionDetailResponse>('/management/permissions', {
    method: 'POST',
    body: payload,
  });
}

export async function updatePermission(
  permissionId: string,
  payload: UpdatePermissionPayload,
): Promise<PermissionDetailResponse> {
  return apiRequest<PermissionDetailResponse>(
    `/management/permissions/id/${permissionId}`,
    { method: 'PATCH', body: payload },
  );
}

export async function deletePermission(permissionId: string): Promise<void> {
  return apiRequest<void>(`/management/permissions/id/${permissionId}`, {
    method: 'DELETE',
  });
}

export async function restorePermission(
  permissionId: string,
): Promise<PermissionDetailResponse> {
  return apiRequest<PermissionDetailResponse>(
    `/management/permissions/id/${permissionId}/restore`,
    { method: 'PATCH' },
  );
}
