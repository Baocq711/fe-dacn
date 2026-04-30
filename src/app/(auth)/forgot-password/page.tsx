import Image from 'next/image';
import ForgotPasswordForm from '@/features/auth/components/ForgotPasswordForm';

const ForgotPasswordPage = () => {
  return (
    <div className='flex min-h-screen'>
      <div className='flex w-full flex-1 flex-col justify-center px-8 py-12 sm:px-12 lg:px-16'>
        <ForgotPasswordForm />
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

export default ForgotPasswordPage;
