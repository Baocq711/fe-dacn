export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  avatar: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
}
