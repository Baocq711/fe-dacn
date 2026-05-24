import { apiRequest } from '@/lib/api/http';
import type { Gender } from '@/features/common/types/enums';

export interface UserProfile {
  userId: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  avatar?: string | null;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  role?: null | {
    roleId: string;
    name: string;
    code: string;
  };
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AdminCreateUserPayload {
  email: string;
  password: string;
  roleId: string;
  name?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

interface AdminCreateUserResponse {
  user: UserProfile;
}

export const USER_ROLE_CODE = 'USER';

export interface GetMeResponse {
  user: UserProfile;
}

export interface UpdateMeResponse {
  user: UserProfile;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
}

export interface UploadAvatarResponse {
  avatarUrl: string;
}

export async function getMyProfile(): Promise<UserProfile | null> {
  try {
    const res = await apiRequest<GetMeResponse>('/users/me');
    return res.user ?? null;
  } catch {
    return null;
  }
}

export async function getMyPermissions(): Promise<void> {
  await apiRequest<unknown>('/users/me/permissions');
}

export async function updateMyProfile(
  payload: UpdateProfilePayload,
): Promise<UserProfile | null> {
  const res = await apiRequest<UpdateMeResponse>('/users/me', {
    method: 'PATCH',
    body: payload,
  });
  return res.user ?? null;
}

export async function createUserAdmin(
  payload: AdminCreateUserPayload,
): Promise<UserProfile | null> {
  const res = await apiRequest<AdminCreateUserResponse>('/users', {
    method: 'POST',
    body: payload,
  });
  return res.user ?? null;
}

export async function uploadAvatar(file: File): Promise<string | null> {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await apiRequest<UploadAvatarResponse>('/users/avatar', {
    method: 'PUT',
    body: formData,
  });
  return res.avatarUrl ?? null;
}
