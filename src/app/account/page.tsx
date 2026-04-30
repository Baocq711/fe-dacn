import { getRequiredSessionUser } from '@/lib/auth/session-user';
import { serverApiOrRedirect } from '@/lib/api/server-auth';
import ProfileCustomer from '@/components/account/ProfileCustomer/ProfileCustomer';
import type { UserProfile } from '@/features/account/types/user.types';
import type { AddressListResponse } from '@/features/account/types/address.types';

export default async function AccountPage() {
  const [user, addressEnvelope] = await Promise.all([
    getRequiredSessionUser<UserProfile>(),
    serverApiOrRedirect<AddressListResponse>('/api/v1/addresses'),
  ]);

  const addresses = addressEnvelope.data?.addresses ?? [];

  return (
    <ProfileCustomer
      user={user}
      addresses={addresses}
    />
  );
}
