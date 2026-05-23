'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { forgotPasswordAction } from '../actions/forgot-password.action';
import { createInitialActionState } from '@/lib/actions/safe-action';

const ForgotPasswordForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');

  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    createInitialActionState(),
  );

  useEffect(() => {
    if (state.eventId > 0 && state.ok) {
      const timer = setTimeout(() => {
        router.push(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.eventId, state.ok, email, router]);

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='text-center text-4xl font-bold'>Quên mật khẩu</h1>
      <p className='mt-4 text-center text-xs text-gray-500'>
        Nhập địa chỉ email của bạn, chúng tôi sẽ gửi mã OTP 6 số để bạn đặt lại
        mật khẩu.
      </p>

      {state.eventId > 0 && !state.ok && (
        <div className='mt-4 rounded-md bg-red-50 p-3 text-sm text-red-500'>
          {state.message}
        </div>
      )}

      {state.eventId > 0 && state.ok && (
        <div className='mt-4 rounded-md bg-green-50 p-3 text-sm text-green-600'>
          {state.message}
        </div>
      )}

      <form
        action={formAction}
        className='mt-8 space-y-6'
      >
        <div className='space-y-2'>
          <label
            htmlFor='email'
            className='text-sm font-medium text-gray-400'
          >
            Địa chỉ email
          </label>
          <div className='relative'>
            <Mail className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              id='email'
              name='email'
              type='email'
              placeholder='Nhập email của bạn'
              className='pl-10'
              disabled={isPending}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          {state.fieldErrors?.email?.[0] && (
            <p className='text-sm text-red-500'>{state.fieldErrors.email[0]}</p>
          )}
        </div>

        <Button
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-4xl'
          type='submit'
          disabled={isPending}
        >
          {isPending ? 'Đang gửi...' : 'Gửi mã OTP'}
        </Button>

        <div className='flex items-center justify-between text-sm'>
          <Link
            href='/sign-in'
            className='text-gray-400 hover:underline'
          >
            {'<'} Quay lại đăng nhập
          </Link>
          <Link
            href='/reset-password'
            className='text-gray-400 hover:underline'
          >
            Đã có mã OTP?
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
