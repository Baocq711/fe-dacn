import type { Gender } from '@/features/common/types/enums';

export interface UserProfile {
  userId: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  avatar?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  roleId?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
