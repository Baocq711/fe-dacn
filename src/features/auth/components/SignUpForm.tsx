'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Lock, Eye, EyeOff, Loader } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { requestOtpAction } from '@/features/auth/actions/request-otp.action';
import {
  signUpFormSchema,
  type SignUpFormInput,
} from '@/features/auth/schemas/sign-up.schema';
import { createInitialActionState } from '@/lib/actions/safe-action';

const SignUpForm = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [state, formAction, isPending] = useActionState(
    requestOtpAction,
    createInitialActionState(),
  );

  const form = useForm<SignUpFormInput>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      fullName: '',
    },
  });

  // Xử lý response từ server action
  useEffect(() => {
    if (state.eventId === 0) return;

    if (state.ok) {
      // Lưu dữ liệu đăng ký để dùng ở trang verify-otp
      const values = form.getValues();
      sessionStorage.setItem(
        'signUpData',
        JSON.stringify({
          email: values.email,
          password: values.password,
          name: values.fullName,
        }),
      );
      router.push('/sign-up/verify-otp');
      return;
    }

    // Map server field errors vào react-hook-form
    if (state.fieldErrors) {
      for (const [field, messages] of Object.entries(state.fieldErrors)) {
        if (messages?.[0]) {
          form.setError(field as keyof SignUpFormInput, {
            message: messages[0],
          });
        }
      }
    }
  }, [state.eventId, state.ok, state.fieldErrors, router, form]);

  const onSubmit = (data: SignUpFormInput) => {
    if (!agreedToTerms) return;

    // requestOtpAction chỉ cần email
    const fd = new FormData();
    fd.append('email', data.email);
    startTransition(() => formAction(fd));
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      <h1 className='mb-8 text-center text-3xl font-semibold text-gray-900'>
        Đăng ký
      </h1>

      {/* Lỗi chung từ server */}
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
          <label className='text-sm font-medium text-gray-600'>Họ tên</label>
          <div className='relative'>
            <User className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <Input
              placeholder='Nhập họ và tên'
              className='pl-10'
              disabled={isPending}
              autoComplete='name'
              {...form.register('fullName')}
            />
          </div>
          {form.formState.errors.fullName && (
            <p className='text-sm text-red-500'>
              {form.formState.errors.fullName.message}
            </p>
          )}
        </div>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-600'>Email</label>
          <div className='relative'>
            <Mail className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <Input
              placeholder='example@gmail.com'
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
              placeholder='Nhập ít nhất 8 ký tự'
              className='pr-10 pl-10'
              disabled={isPending}
              autoComplete='new-password'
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

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-600'>
            Xác nhận mật khẩu
          </label>
          <div className='relative'>
            <Lock className='absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder='Nhập lại mật khẩu'
              className='pr-10 pl-10'
              disabled={isPending}
              autoComplete='new-password'
              {...form.register('confirmPassword')}
            />
          </div>
          {form.formState.errors.confirmPassword && (
            <p className='text-sm text-red-500'>
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className='flex items-start space-x-2'>
          <Checkbox
            checked={agreedToTerms}
            onCheckedChange={(v) => setAgreedToTerms(!!v)}
            className='border-primary data-[state=checked]:border-primary data-[state=checked]:bg-primary'
          />
          <Label className='cursor-pointer text-sm font-normal text-gray-600'>
            Bằng việc đăng ký, tôi đồng ý với{' '}
            <Link
              href='/terms'
              className='text-primary hover:underline'
            >
              Điều khoản sử dụng
            </Link>{' '}
            &{' '}
            <Link
              href='/privacy'
              className='text-primary hover:underline'
            >
              Chính sách bảo mật
            </Link>
          </Label>
        </div>

        <Button
          type='submit'
          className='bg-primary text-primary-foreground hover:bg-primary/90 w-full py-5'
          disabled={isPending || !agreedToTerms}
        >
          {isPending ? (
            <>
              <Loader className='mr-2 h-4 w-4 animate-spin' />
              Đang gửi mã...
            </>
          ) : (
            'Đăng ký'
          )}
        </Button>
      </form>

      <div className='mt-4 text-center text-sm text-gray-600'>
        Đã có tài khoản?{' '}
        <Link
          href='/sign-in'
          className='text-primary hover:underline'
        >
          Đăng nhập
        </Link>
      </div>
    </div>
  );
};

export default SignUpForm;
