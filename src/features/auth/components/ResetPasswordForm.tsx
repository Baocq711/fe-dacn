'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Eye, EyeOff, Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import StrengthLevel from '@/components/ui/strength-level';
import { resetPasswordAction } from '../actions/reset-password.action';
import { createInitialActionState } from '@/lib/actions/safe-action';

interface ResetPasswordFormProps {
  email?: string;
}

const ResetPasswordForm = ({ email: initialEmail }: ResetPasswordFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(initialEmail ?? '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    createInitialActionState(),
  );

  useEffect(() => {
    if (state.eventId > 0 && state.ok) {
      const timer = setTimeout(() => {
        window.location.href = '/sign-in';
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.eventId, state.ok]);

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='text-center text-4xl font-bold'>Đặt lại mật khẩu</h1>
      <p className='mt-4 text-center text-xs text-gray-500'>
        Nhập mã OTP đã gửi đến email của bạn cùng mật khẩu mới để đặt lại.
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
            Email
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

        <div className='space-y-2'>
          <label
            htmlFor='otp'
            className='text-sm font-medium text-gray-400'
          >
            Mã OTP (6 chữ số)
          </label>
          <input
            type='hidden'
            name='otp'
            value={otp}
          />
          <div className='flex justify-center'>
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={setOtp}
              disabled={isPending}
            >
              <InputOTPGroup className='gap-3'>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className='h-12 w-12 rounded-lg border-gray-300 text-lg'
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          {state.fieldErrors?.otp?.[0] && (
            <p className='text-center text-sm text-red-500'>
              {state.fieldErrors.otp[0]}
            </p>
          )}
        </div>

        <div className='space-y-2'>
          <label
            htmlFor='newPassword'
            className='text-sm font-medium text-gray-400'
          >
            Mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              id='newPassword'
              name='newPassword'
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu mới'
              className='pl-10'
              disabled={isPending}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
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
            {/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? '✓' : '•'} Chứa ký tự đặc
            biệt
          </li>
        </ul>

        <div className='space-y-2'>
          <label
            htmlFor='confirmPassword'
            className='text-sm font-medium text-gray-400'
          >
            Xác nhận mật khẩu mới
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-300' />
            <Input
              id='confirmPassword'
              name='confirmPassword'
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập lại mật khẩu mới'
              className='pl-10'
              disabled={isPending}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {state.fieldErrors?.confirmPassword?.[0] && (
            <p className='text-sm text-red-500'>
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        <Button
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-4xl'
          type='submit'
          disabled={isPending}
        >
          {isPending ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
        </Button>

        <div className='flex items-center justify-between text-sm'>
          <Link
            href='/forgot-password'
            className='text-gray-400 hover:underline'
          >
            Gửi lại mã OTP
          </Link>
          <Link
            href='/sign-in'
            className='text-gray-400 hover:underline'
          >
            {'<'} Quay lại đăng nhập
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordForm;
