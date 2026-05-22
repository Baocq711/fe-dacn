'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    // TODO(BE): chưa có endpoint POST /api/v1/auth/forgot-password trong OpenAPI.
    // Khi BE sẵn sàng: thay setTimeout bằng apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }).
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess('Liên kết đặt lại mật khẩu đã được gửi đến email của bạn.');
    }, 500);
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='text-center text-4xl font-bold'>Quên mật khẩu</h1>
      <p className='mt-4 text-center text-xs text-gray-500'>
        Nhập địa chỉ email của bạn, chúng tôi sẽ gửi liên kết đặt lại mật khẩu
        cho bạn.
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
            Địa chỉ email
          </label>
          <div className='relative'>
            <Mail className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              placeholder='Nhập email của bạn'
              className='pl-10'
              disabled={isSubmitting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <Button
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-4xl'
          type='submit'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Đang gửi...' : 'Gửi email'}
        </Button>

        <div className='text-center'>
          <Link
            href='/sign-in'
            className='text-sm text-gray-400 hover:underline'
          >
            {'<'} Quay lại đăng nhập
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
