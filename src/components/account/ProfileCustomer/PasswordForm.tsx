'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Eye, EyeOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from '@/features/account/schemas/change-password.schema';
import { changePasswordAction } from '@/features/account/actions/change-password.action';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { useServerActionToast } from '@/lib/hooks/use-server-action-toast';

const PasswordForm = () => {
  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    createInitialActionState(),
  );
  useServerActionToast(state);

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (state.eventId === 0) return;

    if (state.ok) {
      form.reset();
      return;
    }

    if (state.fieldErrors) {
      for (const [field, messages] of Object.entries(state.fieldErrors)) {
        if (messages?.[0]) {
          form.setError(field as keyof ChangePasswordInput, {
            message: messages[0],
          });
        }
      }
    }
  }, [state.eventId, state.ok, state.fieldErrors, form]);

  const onSubmit = (data: ChangePasswordInput) => {
    const formData = new FormData();
    formData.append('currentPassword', data.currentPassword);
    formData.append('newPassword', data.newPassword);
    formData.append('confirmPassword', data.confirmPassword);
    startTransition(() => formAction(formData));
  };

  return (
    <div className='mt-6 rounded-lg border p-6'>
      <h2 className='mb-1 flex items-center gap-2 text-xl font-semibold'>
        <Lock className='h-4 w-4' />
        Đổi mật khẩu
      </h2>
      <p className='mb-4 text-sm text-gray-500'>
        Cập nhật mật khẩu để bảo vệ tài khoản của bạn.
      </p>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='grid grid-cols-1 gap-4 md:grid-cols-3'
      >
        <div className='space-y-1'>
          <Label
            htmlFor='currentPassword'
            className='text-sm font-medium'
          >
            Mật khẩu hiện tại
          </Label>
          <div className='relative'>
            <Input
              id='currentPassword'
              type={showPasswords.currentPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu hiện tại'
              {...form.register('currentPassword')}
            />
            <button
              type='button'
              onClick={() =>
                setShowPasswords((p) => ({
                  ...p,
                  currentPassword: !p.currentPassword,
                }))
              }
              className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {showPasswords.currentPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
          {form.formState.errors.currentPassword && (
            <p className='text-xs text-red-500'>
              {form.formState.errors.currentPassword.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label
            htmlFor='newPassword'
            className='text-sm font-medium'
          >
            Mật khẩu mới
          </Label>
          <div className='relative'>
            <Input
              id='newPassword'
              type={showPasswords.newPassword ? 'text' : 'password'}
              placeholder='Nhập mật khẩu mới'
              {...form.register('newPassword')}
            />
            <button
              type='button'
              onClick={() =>
                setShowPasswords((p) => ({ ...p, newPassword: !p.newPassword }))
              }
              className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {showPasswords.newPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
          {form.formState.errors.newPassword && (
            <p className='text-xs text-red-500'>
              {form.formState.errors.newPassword.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label
            htmlFor='confirmPassword'
            className='text-sm font-medium'
          >
            Xác nhận mật khẩu mới
          </Label>
          <div className='relative'>
            <Input
              id='confirmPassword'
              type={showPasswords.confirmPassword ? 'text' : 'password'}
              placeholder='Xác nhận mật khẩu mới'
              {...form.register('confirmPassword')}
            />
            <button
              type='button'
              onClick={() =>
                setShowPasswords((p) => ({
                  ...p,
                  confirmPassword: !p.confirmPassword,
                }))
              }
              className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {showPasswords.confirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
          {form.formState.errors.confirmPassword && (
            <p className='text-xs text-red-500'>
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        {state.eventId > 0 &&
          !state.ok &&
          !state.fieldErrors &&
          state.message && (
            <p className='col-span-1 text-sm text-red-500 md:col-span-3'>
              {state.message}
            </p>
          )}

        <div className='col-span-1 md:col-span-3'>
          <Button
            type='submit'
            disabled={isPending}
          >
            {isPending ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PasswordForm;
