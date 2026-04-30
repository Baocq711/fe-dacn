import Image from 'next/image';
import SignInForm from '@/features/auth/components/SignInForm';

const SignInPage = () => {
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
