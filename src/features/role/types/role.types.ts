import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Permission {
  permissionId: string;
  resource: string;
  action: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface Role {
  roleId: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  permissionCount?: number;
  permissions?: Permission[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface RoleUser {
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  assignedAt?: string;
}

export interface RoleListResponse {
  roles: Role[];
  pagination: PaginationResponse;
}

export interface RoleDetailResponse {
  role: Role;
}

export interface RoleUsersResponse {
  users: RoleUser[];
  pagination: PaginationResponse;
}

export interface PermissionListResponse {
  permissions: Permission[];
  pagination: PaginationResponse;
}

export interface PermissionDetailResponse {
  permission: Permission;
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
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
  isActive: boolean;
}

export interface UpdatePermissionPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface RoleListParams {
  page?: number;
  limit?: number;
  search?: string;
  code?: string;
  isActive?: boolean;
  includePermissionCount?: boolean;
}

export interface PermissionListParams {
  page?: number;
  limit?: number;
  search?: string;
  resource?: string;
  action?: string;
  code?: string;
  isActive?: boolean;
}
