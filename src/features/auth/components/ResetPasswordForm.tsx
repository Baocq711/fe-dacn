'use client';

import { useState, type FormEvent } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import StrengthLevel from '@/components/ui/strength-level';

interface ResetPasswordFormProps {
  token?: string;
}

const ResetPasswordForm = (_props: ResetPasswordFormProps) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsSubmitting(true);

    // TODO(BE): chưa có endpoint POST /api/v1/auth/reset-password trong OpenAPI.
    // Khi BE sẵn sàng: thay setTimeout bằng apiRequest('/auth/reset-password', { method: 'POST', body: { token, password } }).
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess('Mật khẩu đã được đặt lại thành công.');
    }, 500);
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='text-center text-4xl font-bold'>Đặt lại mật khẩu</h1>
      <p className='mt-4 text-center text-xs text-gray-500'>
        Nhập mật khẩu mới bên dưới để đặt lại mật khẩu tài khoản của bạn.
      </p>

      {error && (
        <div className='mt-4 rounded-md bg-red-50 p-3 text-sm text-red-500'>
          {error}
        </div>
      )}

      {success && (
        <div className='mt-4 rounded-md bg-green-50 p-3 text-sm text-green-600'>
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className='mt-8 space-y-6'
      >
        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu mới'
              className='pl-10'
              disabled={isSubmitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
          className='mt-5'
          password={password}
        />

        <ul className='mt-4 mb-2 text-sm text-gray-400'>
          <li
            className={`flex items-center ${password.length >= 8 ? 'text-green-500' : ''}`}
          >
            {password.length >= 8 ? '✓' : '•'} Ít nhất 8 ký tự
          </li>
          <li
            className={`flex items-center ${/[A-Z]/.test(password) ? 'text-green-500' : ''}`}
          >
            {/[A-Z]/.test(password) ? '✓' : '•'} Chứa chữ in hoa
          </li>
          <li
            className={`flex items-center ${/[a-z]/.test(password) ? 'text-green-500' : ''}`}
          >
            {/[a-z]/.test(password) ? '✓' : '•'} Chứa chữ thường
          </li>
          <li
            className={`flex items-center ${/\d/.test(password) ? 'text-green-500' : ''}`}
          >
            {/\d/.test(password) ? '✓' : '•'} Chứa số
          </li>
          <li
            className={`flex items-center ${/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-500' : ''}`}
          >
            {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? '✓' : '•'} Chứa ký tự đặc
            biệt
          </li>
        </ul>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-400'>
            Xác nhận mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập lại mật khẩu mới'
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
          {isSubmitting ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
        </Button>
      </form>
    </div>
  );
};

export default ResetPasswordForm;
