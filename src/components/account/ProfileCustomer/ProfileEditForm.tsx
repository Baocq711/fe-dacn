import Image from 'next/image';
import type { ChangeEvent, RefObject } from 'react';
import { Controller, type UseFormReturn } from 'react-hook-form';

import type { Value as E164Value } from 'react-phone-number-input';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { type UpdateProfileInput } from '@/features/account/schemas/update-profile.schema';
import type { UserProfile } from '@/features/account/types/user.types';
import { CheckCircle, Upload } from 'lucide-react';

interface ProfileEditFormProps {
  user: UserProfile;
  form: UseFormReturn<UpdateProfileInput>;
  isProfilePending: boolean;
  isAvatarPending: boolean;
  avatarInputRef: RefObject<HTMLInputElement | null>;
  onAvatarChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (data: UpdateProfileInput) => void;
  onCancel: () => void;
  serverErrorMessage?: string;
}

const ProfileEditForm = ({
  user,
  form,
  isProfilePending,
  isAvatarPending,
  avatarInputRef,
  onAvatarChange,
  onSubmit,
  onCancel,
  serverErrorMessage,
}: ProfileEditFormProps) => {
  return (
    <form
      className='space-y-6'
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className='flex items-center gap-4'>
        <Image
          src={user.avatar || 'https://placehold.co/120x120/png?text=No+Avatar'}
          alt='Avatar'
          width={120}
          height={120}
          className='h-30 w-30 rounded-full border-2 border-gray-300 object-cover'
        />

        <Input
          ref={avatarInputRef}
          type='file'
          accept='image/jpeg,image/png,image/gif,image/webp'
          className='hidden'
          onChange={onAvatarChange}
        />

        <Button
          variant='outline'
          size='sm'
          type='button'
          disabled={isAvatarPending}
          onClick={() => avatarInputRef.current?.click()}
        >
          <Upload />
          {isAvatarPending ? 'Đang upload...' : 'Upload ảnh mới'}
        </Button>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div className='space-y-1'>
          <Label>Họ tên</Label>
          <Input
            {...form.register('name')}
            type='text'
            disabled={isProfilePending}
            placeholder='Nguyen Van A'
          />
          {form.formState.errors.name && (
            <p className='mt-1 text-sm text-red-500'>
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label>Email</Label>
          <div className='flex items-center gap-2'>
            <Input
              value={user.email}
              type='email'
              disabled
              readOnly
              className='min-w-0 flex-1'
            />
            {user.emailVerified && (
              <Badge
                variant='outline'
                className='gap-1 border-green-200 text-green-600'
              >
                <CheckCircle className='size-3' />
                Đã xác thực
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div className='space-y-1'>
          <Label>Số điện thoại</Label>
          <div className='flex items-center gap-2'>
            <Controller
              name='phone'
              control={form.control}
              render={({ field }) => (
                <PhoneInput
                  value={(field.value || undefined) as E164Value | undefined}
                  onChange={(v) => field.onChange(v ?? '')}
                  defaultCountry='VN'
                  disabled={isProfilePending}
                  listClassName='h-[300px] overflow-y-auto'
                />
              )}
            />
            {user.phoneVerified && (
              <Badge
                variant='outline'
                className='gap-1 border-green-200 text-green-600'
              >
                <CheckCircle className='size-3' />
                Đã xác thực
              </Badge>
            )}
          </div>
          {form.formState.errors.phone && (
            <p className='mt-1 text-sm text-red-500'>
              {form.formState.errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div className='space-y-1'>
          <Label>Ngày sinh</Label>
          <Controller
            name='dateOfBirth'
            control={form.control}
            render={({ field }) => (
              <DatePickerInput
                value={field.value || ''}
                onChange={(v) => field.onChange(v)}
                disabled={isProfilePending}
                maxDate={new Date()}
                placeholder='Chọn ngày sinh'
              />
            )}
          />
          {form.formState.errors.dateOfBirth && (
            <p className='mt-1 text-sm text-red-500'>
              {form.formState.errors.dateOfBirth.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label>Giới tính</Label>
          <Controller
            name='gender'
            control={form.control}
            render={({ field }) => (
              <Select
                value={field.value || ''}
                onValueChange={field.onChange}
                disabled={isProfilePending}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='-- Chọn --' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='male'>Nam</SelectItem>
                  <SelectItem value='female'>Nữ</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.gender && (
            <p className='mt-1 text-sm text-red-500'>
              {form.formState.errors.gender.message}
            </p>
          )}
        </div>
      </div>

      {serverErrorMessage && (
        <div className='rounded-md bg-red-50 p-3 text-sm text-red-500'>
          {serverErrorMessage}
        </div>
      )}

      <div className='flex gap-3 pt-4'>
        <Button
          type='submit'
          variant='default'
          size='default'
          disabled={isProfilePending}
        >
          {isProfilePending ? 'Đang lưu...' : 'Lưu thay đổi'}
        </Button>

        <Button
          type='button'
          variant='outline'
          size='default'
          disabled={isProfilePending}
          onClick={onCancel}
        >
          Hủy
        </Button>
      </div>
    </form>
  );
};

export default ProfileEditForm;
