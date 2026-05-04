import Image from 'next/image';
import SignUpForm from '@/features/auth/components/SignUpForm';

const SignUpPage = () => {
  return (
    <div className='flex min-h-screen'>
      <div className='flex w-full flex-col justify-center px-8 md:w-1/2 md:px-16 lg:px-24'>
        <SignUpForm />
      </div>

      <div className='relative hidden w-1/2 md:block'>
        <Image
          src='/pexels-photo-3419692.jpeg'
          alt='Celebration'
          fill
          sizes='1'
          className='object-cover'
          priority
        />
      </div>
    </div>
  );
};

export default SignUpPage;
