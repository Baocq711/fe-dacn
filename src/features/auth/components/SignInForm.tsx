'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { signInAction } from '@/features/auth/actions/sign-in.action';
import {
  signInSchema,
  type SignInInput,
} from '@/features/auth/schemas/sign-in.schema';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { USER_ROLE_CODE } from '@/features/user/services/user.service';

const SignInForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [state, formAction, isPending] = useActionState(
    signInAction,
    createInitialActionState(),
  );

  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  // Hiển thị success message từ trang đăng ký
  useEffect(() => {
    const msg = sessionStorage.getItem('signUpSuccess');
    if (msg) {
      setSuccessMsg(msg);
      sessionStorage.removeItem('signUpSuccess');
    }
  }, []);

  // Xử lý response từ server action
  useEffect(() => {
    if (state.eventId === 0) return;

    if (state.ok) {
      const roleCode = (state.data as { roleCode?: string | null } | undefined)
        ?.roleCode;

      if (roleCode === USER_ROLE_CODE) {
        const redirect = searchParams.get('redirect') || '/';
        router.push(redirect);
      } else if (roleCode) {
        router.push('/admin');
      } else {
        router.push('/');
      }
      return;
    }

    // Map server field errors vào react-hook-form
    if (state.fieldErrors) {
      for (const [field, messages] of Object.entries(state.fieldErrors)) {
        if (messages?.[0]) {
          form.setError(field as keyof SignInInput, {
            message: messages[0],
          });
        }
      }
    }
  }, [
    state.eventId,
    state.ok,
    state.data,
    state.fieldErrors,
    searchParams,
    router,
    form,
  ]);

  const onSubmit = (data: SignInInput) => {
    const fd = new FormData();
    fd.append('email', data.email);
    fd.append('password', data.password);
    startTransition(() => formAction(fd));
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='mb-8 text-center text-3xl font-semibold text-gray-900'>
        Đăng nhập
      </h1>

      {successMsg && (
        <div className='mb-4 rounded-md bg-green-50 p-3 text-sm text-green-600'>
          {successMsg}
        </div>
      )}

      {/* Lỗi chung từ server (không phải field error) */}
      {state.eventId > 0 && !state.ok && !state.fieldErrors && (
        <div className='mb-4 rounded-md bg-red-50 p-3 text-sm text-red-500'>
          {state.message}
        </div>
      )}

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='space-y-5'
      >
        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-600'>Email</label>
          <div className='relative'>
            <Mail className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <Input
              placeholder='Nhập email của bạn'
              className='pl-10'
              disabled={isPending}
              autoComplete='email'
              {...form.register('email')}
            />
          </div>
          {form.formState.errors.email && (
            <p className='text-sm text-red-500'>
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-600'>Mật khẩu</label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu'
              className='pr-10 pl-10'
              disabled={isPending}
              autoComplete='current-password'
              {...form.register('password')}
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
          {form.formState.errors.password && (
            <p className='text-sm text-red-500'>
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-2'>
            <Checkbox
              id='remember'
              className='border-primary data-[state=checked]:border-primary data-[state=checked]:bg-primary'
            />
            <Label
              htmlFor='remember'
              className='cursor-pointer text-sm font-normal text-gray-600'
            >
              Ghi nhớ đăng nhập
            </Label>
          </div>
          <Link
            href='/forgot-password'
            className='text-primary text-sm hover:underline'
          >
            Quên mật khẩu?
          </Link>
        </div>

        <Button
          type='submit'
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full py-5'
          disabled={isPending}
        >
          {isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>
      </form>

      <div className='mt-4 flex items-center justify-end text-sm'>
        <div className='text-gray-600'>
          Chưa có tài khoản?{' '}
          <Link
            href='/sign-up'
            className='text-primary hover:underline'
          >
            Đăng ký
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignInForm;
