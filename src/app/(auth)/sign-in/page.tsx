import Image from 'next/image';
import { redirect } from 'next/navigation';

import SignInForm from '@/features/auth/components/SignInForm';
import { getOptionalSessionUser } from '@/lib/auth/session-user';
import {
  USER_ROLE_CODE,
  type UserProfile,
} from '@/features/user/services/user.service';

interface SignInPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

const SignInPage = async ({ searchParams }: SignInPageProps) => {
  const profile = await getOptionalSessionUser<UserProfile>();

  if (profile) {
    if (profile.role?.code === USER_ROLE_CODE) {
      const { redirect: redirectTo } = await searchParams;
      redirect(redirectTo || '/');
    }
    redirect('/admin');
  }

  return (
    <div className='flex min-h-screen'>
      <div className='flex w-full flex-col justify-center px-8 md:w-1/2 md:px-16 lg:px-24'>
        <SignInForm />
      </div>

      <div className='relative hidden w-1/2 md:block'>
        <Image
          src='/pexels-photo-4723162.jpeg'
          alt='Fashion models'
          fill
          className='object-cover'
          priority
        />
      </div>
    </div>
  );
};

export default SignInPage;
