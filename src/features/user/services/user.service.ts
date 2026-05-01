import { apiRequest } from '@/lib/api/http';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  avatarUrl?: string;
  role?: {
    id: string;
    name: string;
    code: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfileResponse {
  user: UserProfile;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
}

export interface UploadAvatarResponse {
  avatarUrl: string;
}

export async function getMyProfile(): Promise<UserProfile | null> {
  try {
    const res = await apiRequest<UserProfileResponse>('/users/me');
    return res.user ?? null;
  } catch {
    return null;
  }
}

export async function updateMyProfile(
  payload: UpdateProfilePayload,
): Promise<UserProfile | null> {
  const res = await apiRequest<UserProfileResponse>('/users/me', {
    method: 'PATCH',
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
