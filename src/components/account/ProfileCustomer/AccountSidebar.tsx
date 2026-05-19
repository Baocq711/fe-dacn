import Image from 'next/image';
import { Gem } from 'lucide-react';

import type { UserProfile } from '@/features/account/types/user.types';

interface AccountSidebarProps {
  user: UserProfile;
}

const AccountSidebar = ({ user }: AccountSidebarProps) => {
  const joinedAt = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('vi-VN')
    : '-';

  return (
    <div className='mr-0 h-full w-full rounded-lg bg-white p-6 shadow-md lg:mr-4'>
      <div className='rounded-md bg-white'>
        <h3 className='mb-2 text-lg font-medium text-gray-700'>
          Thông tin tài khoản
        </h3>

        <div className='flex items-center gap-3'>
          <Image
            src={user.avatar || '/avatar-placeholder.png'}
            alt='Avatar'
            width={48}
            height={48}
            className='h-12 w-12 rounded-full border border-gray-200 object-cover'
          />

          <div>
            <p className='text-sm font-medium text-gray-800'>
              {user.name || '-'}
            </p>
            <p className='text-xs text-gray-500'>{user.email}</p>
          </div>
        </div>

        <ul className='mt-3 space-y-1 text-sm text-gray-600'>
          <li>Tham gia: {joinedAt}</li>
        </ul>
      </div>   
{/* 
      <div className='mt-8 border-t pt-6'>
        <h3 className='mt-4 mb-2 text-lg font-medium text-gray-700'>
          Membership
        </h3>

        <div className='flex items-center gap-2'>
          <span className='inline-flex items-center gap-1 text-2xl font-medium'>
            <Gem className='h-6 w-6' />
            Gold Tier
          </span>
        </div>

        <div className='mt-2'>
          <p className='text-sm text-gray-600'>
            Your current membership benefits:
          </p>
        </div>

        <ul className='mt-2 space-y-1 px-4'>
          <li className='text-sm text-gray-600'>
            Exclusive access to premium products
          </li>
          <li className='text-sm text-gray-600'>Priority customer support</li>
          <li className='text-sm text-gray-600'>Free shipping on all orders</li>
        </ul>
      </div> */}
    </div>
  );
};

export default AccountSidebar;
