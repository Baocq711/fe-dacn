'use client';

import {
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import type { UserProfile } from '@/features/account/types/user.types';
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from '@/features/account/schemas/update-profile.schema';
import { updateProfileAction } from '@/features/account/actions/update-profile.action';
import { uploadAvatarAction } from '@/features/account/actions/upload-avatar.action';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { useServerActionToast } from '@/lib/hooks/use-server-action-toast';

import ProfileEditForm from './ProfileEditForm';
import ProfileReadonlyView from './ProfileReadonlyView';

interface ProfileInfoSectionProps {
  user: UserProfile;
}

const ProfileInfoSection = ({ user }: ProfileInfoSectionProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const defaultValues = useMemo<UpdateProfileInput>(() => {
    let phone = user.phone ?? '';
    // Normalize số điện thoại cũ dạng local (0xxx) → E.164 (+84xxx)
    if (phone && !phone.startsWith('+')) {
      phone = '+84' + phone.replace(/^0/, '');
    }
    return {
      name: user.name ?? '',
      phone,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
      gender:
        user.gender === 'male' || user.gender === 'female' ? user.gender : '',
    };
  }, [user.name, user.phone, user.dateOfBirth, user.gender]);

  const [profileState, profileFormAction, isProfilePending] = useActionState(
    updateProfileAction,
    createInitialActionState(),
  );
  useServerActionToast(profileState);

  const [avatarState, avatarFormAction, isAvatarPending] = useActionState(
    uploadAvatarAction,
    createInitialActionState(),
  );
  useServerActionToast(avatarState);

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  useEffect(() => {
    if (profileState.eventId === 0) return;

    if (profileState.ok) {
      form.clearErrors();
      setIsEditing(false);
      return;
    }

    if (profileState.fieldErrors) {
      for (const [field, messages] of Object.entries(
        profileState.fieldErrors,
      )) {
        if (messages?.[0]) {
          form.setError(field as keyof UpdateProfileInput, {
            message: messages[0],
          });
        }
      }
    }
  }, [profileState.eventId, profileState.ok, profileState.fieldErrors, form]);

  const onSubmit = (data: UpdateProfileInput) => {
    const formData = new FormData();

    if (data.name) formData.append('name', data.name);
    if (data.phone) formData.append('phone', data.phone);
    if (data.dateOfBirth) formData.append('dateOfBirth', data.dateOfBirth);
    if (data.gender) formData.append('gender', data.gender);

    startTransition(() => profileFormAction(formData));
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    startTransition(() => avatarFormAction(formData));
  };

  const handleCancelEdit = () => {
    form.reset(defaultValues);
    form.clearErrors();
    setIsEditing(false);
  };

  const serverErrorMessage =
    profileState.eventId > 0 &&
    !profileState.ok &&
    !profileState.fieldErrors &&
    profileState.message
      ? profileState.message
      : undefined;

  return (
    <div>
      <h2 className='mb-4 text-2xl font-semibold'>Profile Information</h2>

      <div className='space-y-4'>
        {isEditing ? (
          <ProfileEditForm
            user={user}
            form={form}
            isProfilePending={isProfilePending}
            isAvatarPending={isAvatarPending}
            avatarInputRef={avatarInputRef}
            onAvatarChange={handleAvatarChange}
            onSubmit={onSubmit}
            onCancel={handleCancelEdit}
            serverErrorMessage={serverErrorMessage}
          />
        ) : (
          <ProfileReadonlyView
            user={user}
            onEdit={() => setIsEditing(true)}
          />
        )}
      </div>
    </div>
  );
};

export default ProfileInfoSection;
