import { apiRequest } from '@/lib/api/http';
import type {
  AssignRolePayload,
  AssignUserRoleResponse,
  CreateRolePayload,
  RoleDetail,
  RoleDetailResponse,
  RoleListParams,
  RoleListResponse,
  RoleUser,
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
): Promise<RoleDetail | null> {
  const res = await apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}`,
    { query: params },
  );
  return res.roleDetail ?? null;
}

export async function createRole(
  payload: CreateRolePayload,
): Promise<RoleDetail | null> {
  const res = await apiRequest<RoleDetailResponse>('/management/roles', {
    method: 'POST',
    body: payload,
  });
  return res.roleDetail ?? null;
}

export async function updateRole(
  roleId: string,
  payload: UpdateRolePayload,
): Promise<RoleDetail | null> {
  const res = await apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}`,
    { method: 'PATCH', body: payload },
  );
  return res.roleDetail ?? null;
}

export async function deleteRole(roleId: string): Promise<void> {
  await apiRequest<void>(`/management/roles/id/${roleId}`, {
    method: 'DELETE',
  });
}

export async function restoreRole(
  roleId: string,
): Promise<RoleDetail | null> {
  const res = await apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}/restore`,
    { method: 'PATCH' },
  );
  return res.roleDetail ?? null;
}

export async function setRolePermissions(
  roleId: string,
  permissionIds: string[],
): Promise<RoleDetail | null> {
  const payload: SetRolePermissionsPayload = { permissionIds };
  const res = await apiRequest<RoleDetailResponse>(
    `/management/roles/id/${roleId}/permissions`,
    { method: 'PUT', body: payload },
  );
  return res.roleDetail ?? null;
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
): Promise<RoleUser | null> {
  const payload: AssignRolePayload = { roleId };
  const res = await apiRequest<AssignUserRoleResponse>(
    `/management/users/id/${userId}/role`,
    { method: 'PATCH', body: payload },
  );
  return res.user ?? null;
}
