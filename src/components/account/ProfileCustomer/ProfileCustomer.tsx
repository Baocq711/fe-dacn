import type { UserProfile } from '@/features/account/types/user.types';
import type { Address } from '@/features/account/types/address.types';

import AccountSidebar from './AccountSidebar';
import AddressBookSection from './AddressBookSection';
import ContactPreferencesSection from './ContactPreferencesSection';
import FavoritesSection from './FavoritesSection';
import ProfileInfoSection from './ProfileInfoSection';

interface ProfileCustomerProps {
  user: UserProfile;
  addresses: Address[];
}

const ProfileCustomer = ({ user, addresses }: ProfileCustomerProps) => {
  return (
    <div className='ml-4 flex flex-col gap-6 lg:flex-row'>
      <div className='order-2 h-full w-full rounded-lg bg-white p-6 shadow-md lg:order-1 lg:w-3/4'>
        <ProfileInfoSection user={user} />
        {/* <ContactPreferencesSection /> */}
        <AddressBookSection addresses={addresses} />
        <FavoritesSection />
      </div>

      <div className='order-1 lg:order-2'>
        <AccountSidebar user={user} />
      </div>
    </div>
  );
};

export default ProfileCustomer;
