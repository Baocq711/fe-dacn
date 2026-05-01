import { apiRequest } from '@/lib/api/http';
import type {
  AssignRolePayload,
  CreateRolePayload,
  RoleDetailResponse,
  RoleListParams,
  RoleListResponse,
  RoleUsersResponse,
  SetRolePermissionsPayload,
  UpdateRolePayload,
} from '@/features/role/types/role.types';
import type { PaginationQuery } from '@/features/common/types/api.types';

export async function listRoles(
  params: RoleListParams = {},
): Promise<RoleListResponse> {
  return apiRequest<RoleListResponse>('/management/roles', { query: params });
}

export async function getRole(
  roleId: string,
  params: { includePermissions?: boolean } = {},
): Promise<RoleDetailResponse> {
  return apiRequest<RoleDetailResponse>(`/management/roles/id/${roleId}`, {
    query: params,
  });
}

export async function createRole(
  payload: CreateRolePayload,
): Promise<RoleDetailResponse> {
  return apiRequest<RoleDetailResponse>('/management/roles', {
    method: 'POST',
    body: payload,
  });
}

export async function updateRole(
  roleId: string,
  payload: UpdateRolePayload,
): Promise<RoleDetailResponse> {
  return apiRequest<RoleDetailResponse>(`/management/roles/id/${roleId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export async function deleteRole(roleId: string): Promise<void> {
  return apiRequest<void>(`/management/roles/id/${roleId}`, {
    method: 'DELETE',
  });
}

export async function restoreRole(roleId: string): Promise<RoleDetailResponse> {
  return apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}/restore`,
    { method: 'PATCH' },
  );
}

export async function setRolePermissions(
  roleId: string,
  permissionIds: string[],
): Promise<RoleDetailResponse> {
  const payload: SetRolePermissionsPayload = { permissionIds };
  return apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}/permissions`,
    { method: 'PUT', body: payload },
  );
}

export async function listUsersByRole(
  roleId: string,
  params: PaginationQuery = {},
): Promise<RoleUsersResponse> {
  return apiRequest<RoleUsersResponse>(`/management/roles/id/${roleId}/users`, {
    query: params,
  });
}

export async function assignRoleToUser(
  userId: string,
  roleId: string,
): Promise<unknown> {
  const payload: AssignRolePayload = { roleId };
  return apiRequest<unknown>(`/management/users/id/${userId}/role`, {
    method: 'PATCH',
    body: payload,
  });
}
