'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import StrengthLevel from '@/components/ui/strength-level';

interface ChangePasswordFormProps {
  onSuccess?: () => void;
}

const ChangePasswordForm = ({ onSuccess }: ChangePasswordFormProps) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword.trim()) {
      setError('Vui long nhap mat khau hien tai.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mat khau xac nhan khong khop.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('Mat khau moi phai khac mat khau hien tai.');
      return;
    }

    setIsSubmitting(true);

    // Mock: gia lap doi mat khau
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess('Mat khau da duoc thay doi thanh cong.');
      onSuccess?.();
    }, 500);
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      {error && (
        <div className='mt-2 rounded-md bg-red-50 p-3 text-sm text-red-500'>
          {error}
        </div>
      )}

      {success && (
        <div className='mt-2 rounded-md bg-green-50 p-3 text-sm text-green-600'>
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className='mt-4 space-y-5'
      >
        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Mat khau hien tai
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhap mat khau hien tai'
              className='pl-10'
              disabled={isSubmitting}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
        </div>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Mat khau moi
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhap mat khau moi'
              className='pl-10 pr-10'
              disabled={isSubmitting}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {showPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </button>
          </div>
        </div>

        <StrengthLevel
          className='mt-3'
          password={newPassword}
        />

        <ul className='mt-4 mb-2 text-sm text-gray-400'>
          <li
            className={`flex items-center ${newPassword.length >= 8 ? 'text-green-500' : ''}`}
          >
            {newPassword.length >= 8 ? '✓' : '•'} It nhat 8 ky tu
          </li>
          <li
            className={`flex items-center ${/[A-Z]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[A-Z]/.test(newPassword) ? '✓' : '•'} Chua chu in hoa
          </li>
          <li
            className={`flex items-center ${/[a-z]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[a-z]/.test(newPassword) ? '✓' : '•'} Chua chu thuong
          </li>
          <li
            className={`flex items-center ${/\d/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/\d/.test(newPassword) ? '✓' : '•'} Chua so
          </li>
          <li
            className={`flex items-center ${/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? '✓' : '•'} Chua ky tu dac biet
          </li>
        </ul>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Xac nhan mat khau moi
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhap lai mat khau moi'
              className='pl-10'
              disabled={isSubmitting}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <Button
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-4xl'
          type='submit'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Dang xu ly...' : 'Change Password'}
        </Button>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
