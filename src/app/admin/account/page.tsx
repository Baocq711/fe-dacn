'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RefreshCcw, Upload } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ymdToRFC3339 } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ChangePasswordForm from '@/features/auth/components/ChangePasswordForm';
import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
} from '@/features/user/services/user.service';
import type { UserProfile } from '@/features/user/services/user.service';

const AccountPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string>(
    'https://placehold.co/96x96',
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const [lastPassword, setLastPassword] = useState('');
  const [passwordMask, setPasswordMask] = useState('••••••••');

  useEffect(() => {
    getMyProfile()
      .then((data) => {
        if (data) {
          setProfile(data);
          setName(data.name ?? '');
          setPhone(data.phone ?? '');
          setDateOfBirth(data.dateOfBirth ? data.dateOfBirth.slice(0, 10) : '');
          setGender(data.gender ?? '');
          setAvatarPreview(data.avatar || 'https://placehold.co/96x96');
        }
      })
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : 'Failed to load profile',
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return objectUrl;
    });
  };

  const handleCancel = () => {
    if (!profile) return;
    setName(profile.name ?? '');
    setPhone(profile.phone ?? '');
    setDateOfBirth(
      profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '',
    );
    setGender(profile.gender ?? '');
    setAvatarPreview(profile.avatar || 'https://placehold.co/96x96');
    setAvatarFile(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (avatarFile) {
        const newUrl = await uploadAvatar(avatarFile);
        if (newUrl) {
          setAvatarPreview(newUrl);
          setAvatarFile(null);
        }
      }
      const updated = await updateMyProfile({
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
        dateOfBirth: ymdToRFC3339(dateOfBirth),
        gender:
          gender === 'male' ||
          gender === 'female' ||
          gender === 'other' ||
          gender === 'unspecified'
            ? gender
            : undefined,
      });
      if (updated) {
        setProfile(updated);
        toast.success('Profile saved successfully');
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save profile',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className='mt-6 rounded-lg bg-white px-6 py-6 shadow'>
        <p className='text-gray-500'>Loading...</p>
      </div>
    );
  }

  return (
    <div className='mt-8 rounded-lg bg-white px-6 py-6 shadow'>
      <h2 className='mb-4 text-2xl font-semibold text-gray-800'>
        Tài khoản của tôi
      </h2>
      <div className='mb-6 flex items-center gap-4'>
        <Image
          src={avatarPreview}
          alt={name || 'User avatar'}
          width={96}
          height={96}
          className='h-24 w-24 rounded-full object-cover'
          unoptimized
        />

        <Input
          ref={fileInputRef}
          type='file'
          accept='image/*'
          className='hidden'
          onChange={handleAvatarChange}
        />

        <Button
          type='button'
          onClick={() => fileInputRef.current?.click()}
          className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
        >
          <Upload className='mr-2 h-4 w-4' />
          Tải ảnh lên
        </Button>
      </div>

      <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
        <div>
          <Label className='text-md mb-2 block text-gray-700'>Tên</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='Your name'
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>Email</Label>
          <Input
            value={profile?.email ?? ''}
            readOnly
            className='bg-gray-50'
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>
            Số điện thoại
          </Label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder='+84...'
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>Ngày sinh</Label>
          <Input
            type='date'
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>Giới tính</Label>
          <Input
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            placeholder='e.g. male / female'
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>Vai trò</Label>
          <Input
            value={profile?.role?.roleId ?? '—'}
            readOnly
            className='bg-gray-50'
          />
        </div>

        <div>
          <Label className='text-md mb-2 block text-gray-700'>Mật khẩu</Label>
          <div className='flex items-center gap-2'>
            <div className='relative flex-1'>
              <Input
                type={showPassword ? 'text' : 'password'}
                value={
                  showPassword ? lastPassword || passwordMask : passwordMask
                }
                readOnly
                className='pr-10'
              />
              <Button
                type='button'
                onClick={() => setShowPassword((prev) => !prev)}
                className='absolute top-1/2 right-3 -translate-y-1/2 bg-transparent text-gray-400 hover:bg-transparent hover:text-gray-600'
              >
                {showPassword ? (
                  <EyeOff className='h-5 w-5' />
                ) : (
                  <Eye className='h-5 w-5' />
                )}
              </Button>
            </div>

            <Button
              type='button'
              onClick={() => setOpenChangePassword(true)}
              className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
            >
              <RefreshCcw className='mr-2 h-4 w-4' />
              Đổi mật khẩu
            </Button>
          </div>
        </div>
      </div>

      <div className='mt-8 flex justify-end gap-4'>
        <Button
          type='button'
          variant='secondary'
          onClick={handleCancel}
        >
          Hủy
        </Button>
        <Button
          type='button'
          className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </Button>
      </div>

      <Dialog
        open={openChangePassword}
        onOpenChange={setOpenChangePassword}
      >
        <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>Đổi mật khẩu</DialogTitle>
          </DialogHeader>
          <ChangePasswordForm
            onSuccess={(newPwd) => {
              setOpenChangePassword(false);
              if (newPwd) {
                setLastPassword(newPwd);
                setPasswordMask('•'.repeat(newPwd.length || 8));
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AccountPage;
