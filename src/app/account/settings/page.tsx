import { getRequiredSessionUser } from '@/lib/auth/session-user';
import SettingCustomer from '@/components/account/SettingCustomer';
import type { UserProfile } from '@/features/account/types/user.types';

export const metadata = {
  title: 'Cài đặt tài khoản - OmniShop',
};

export default async function SettingsPage() {
  const user = await getRequiredSessionUser<UserProfile>();

  return (
    <div className='h-full w-auto'>
      <SettingCustomer user={user} />
    </div>
  );
}
