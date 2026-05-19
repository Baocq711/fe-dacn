import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Permission {
  permissionId: string;
  code: string;
  resource: string;
  action: string;
  name: string;
  description?: string | null;
  isSystem?: boolean;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface Role {
  roleId: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem?: boolean;
  isActive: boolean;
  permissionCount?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface RoleDetail {
  role: Role | null;
  permissions: Permission[];
}

export interface RoleUser {
  userId: string;
  email: string;
  name?: string | null;
  avatar?: string | null;
  roleId: string;
  roleCode: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface RoleListResponse {
  roles: Role[];
  pagination: PaginationResponse;
}

export interface RoleDetailResponse {
  roleDetail: RoleDetail | null;
}

export interface RoleUsersResponse {
  users: RoleUser[];
  pagination: PaginationResponse;
}

export interface AssignUserRoleResponse {
  user: RoleUser | null;
}

export interface PermissionListResponse {
  permissions: Permission[];
  pagination: PaginationResponse;
}

export interface PermissionDetailResponse {
  permission: Permission | null;
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
  permissionIds?: string[];
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface SetRolePermissionsPayload {
  permissionIds: string[];
}

export interface AssignRolePayload {
  roleId: string;
}

export interface CreatePermissionPayload {
  resource: string;
  action: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdatePermissionPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface RoleListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  code?: string;
  isActive?: boolean;
  includePermissionCount?: boolean;
}

export interface PermissionListParams {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  resource?: string;
  action?: string;
  code?: string;
  isActive?: boolean;
}
