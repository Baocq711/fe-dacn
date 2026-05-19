'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import StrengthLevel from '@/components/ui/strength-level';
import { changePasswordAction } from '@/features/auth/actions/change-password.action';

interface ChangePasswordFormProps {
  onSuccess?: (newPassword?: string) => void;
}

const ChangePasswordForm = ({ onSuccess }: ChangePasswordFormProps) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword.trim()) {
      setError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('currentPassword', currentPassword);
    formData.append('newPassword', newPassword);
    formData.append('confirmPassword', confirmPassword);

    const result = await changePasswordAction(
      { ok: true, statusCode: 200, message: '', eventId: 0 },
      formData,
    );

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message ?? 'Đổi mật khẩu thất bại.');
      return;
    }

    setSuccess(result.message ?? 'Mật khẩu đã được thay đổi thành công.');
    onSuccess?.(newPassword);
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
            Mật khẩu hiện tại
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showCurrentPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu hiện tại'
              className='pl-10'
              disabled={isSubmitting}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Button
              type='button'
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className='absolute top-1/2 right-3 -translate-y-1/2 bg-transparent text-gray-400 hover:bg-transparent hover:text-gray-600'
            >
              {showCurrentPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </Button>
          </div>
        </div>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu mới'
              className='pr-10 pl-10'
              disabled={isSubmitting}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute top-1/2 right-3 -translate-y-1/2 bg-transparent text-gray-400 hover:bg-transparent hover:text-gray-600'
            >
              {showPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </Button>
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
            {newPassword.length >= 8 ? '✓' : '•'} Ít nhất 8 ký tự
          </li>
          <li
            className={`flex items-center ${/[A-Z]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[A-Z]/.test(newPassword) ? '✓' : '•'} Chứa chữ in hoa
          </li>
          <li
            className={`flex items-center ${/[a-z]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[a-z]/.test(newPassword) ? '✓' : '•'} Chứa chữ thường
          </li>
          <li
            className={`flex items-center ${/\d/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/\d/.test(newPassword) ? '✓' : '•'} Chứa số
          </li>
          <li
            className={`flex items-center ${/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? 'text-green-500' : ''}`}
          >
            {/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? '✓' : '•'} Chứa ký tự
            đặc biệt
          </li>
        </ul>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Xác nhận mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder='Nhập lại mật khẩu mới'
              className='pl-10'
              disabled={isSubmitting}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button
              type='button'
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className='absolute top-1/2 right-3 -translate-y-1/2 bg-transparent text-gray-400 hover:bg-transparent hover:text-gray-600'
            >
              {showConfirmPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </Button>
          </div>
        </div>

        <Button
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-4xl'
          type='submit'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Đang xử lý...' : 'Thay đổi mật khẩu'}
        </Button>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
