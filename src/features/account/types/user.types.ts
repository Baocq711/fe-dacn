export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  phone?: string | null;
  avatarUrl?: string | null;
  avatar?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  dateOfBirth?: string | null;
  gender?: string | null;
  roleId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
