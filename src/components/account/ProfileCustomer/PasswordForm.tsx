'use client';

import { startTransition, useActionState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';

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
          <Input
            id='currentPassword'
            type='password'
            placeholder='Nhập mật khẩu hiện tại'
            {...form.register('currentPassword')}
          />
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
          <Input
            id='newPassword'
            type='password'
            placeholder='Nhập mật khẩu mới'
            {...form.register('newPassword')}
          />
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
          <Input
            id='confirmPassword'
            type='password'
            placeholder='Xác nhận mật khẩu mới'
            {...form.register('confirmPassword')}
          />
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
