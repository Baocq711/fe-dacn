import type { UserProfile } from '@/features/account/types/user.types';
import ProfileInfoSection from './ProfileCustomer/ProfileInfoSection';
import PasswordForm from './ProfileCustomer/PasswordForm';

interface SettingCustomerProps {
  user: UserProfile;
}

const SettingCustomer = ({ user }: SettingCustomerProps) => {
  return (
    <div className='ml-0 rounded-xl bg-white p-5 shadow-md md:ml-4'>
      <div className='mb-6'>
        <h1 className='text-2xl font-bold'>Cài đặt tài khoản</h1>
        <p className='text-gray-500'>Quản lý thông tin cá nhân và bảo mật.</p>
      </div>

      {/* <ProfileInfoSection user={user} /> */}
      <PasswordForm />
    </div>
  );
};

export default SettingCustomer;
