import Image from 'next/image';

import { Button } from '@/components/ui/button';

import type { UserProfile } from '@/features/account/types/user.types';

interface ProfileReadonlyViewProps {
  user: UserProfile;
  onEdit: () => void;
}

const ProfileReadonlyView = ({ user, onEdit }: ProfileReadonlyViewProps) => {
  const displayGender =
    user.gender === 'male' ? 'Nam' : user.gender === 'female' ? 'Nữ' : '-';

  const displayDob = user.dateOfBirth
    ? new Date(user.dateOfBirth).toLocaleDateString('vi-VN')
    : '-';

  return (
    <div className='space-y-6'>
      <div className='flex items-center gap-4'>
        <Image
          src={user.avatar || '/avatar-placeholder.png'}
          alt='Avatar'
          width={120}
          height={120}
          className='h-30 w-30 rounded-full border-2 border-gray-300 object-cover'
        />

        <div>
          <h3 className='text-lg font-medium'>{user.name || '-'}</h3>
          <p className='text-sm text-gray-500'>{user.email}</p>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div>
          <p className='text-sm font-medium text-gray-700'>Số điện thoại</p>
          <p className='mt-1 text-sm text-gray-600'>{user.phone || '-'}</p>
        </div>

        <div>
          <p className='text-sm font-medium text-gray-700'>Ngày sinh</p>
          <p className='mt-1 text-sm text-gray-600'>{displayDob}</p>
        </div>

        <div>
          <p className='text-sm font-medium text-gray-700'>Giới tính</p>
          <p className='mt-1 text-sm text-gray-600'>{displayGender}</p>
        </div>
      </div>

      <div className='pt-4'>
        <Button
          variant='outline'
          size='default'
          onClick={onEdit}
        >
          Chỉnh sửa
        </Button>
      </div>
    </div>
  );
};

export default ProfileReadonlyView;
