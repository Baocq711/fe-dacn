'use client';

import { startTransition, useState, useEffect, useActionState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { signUpAction } from '@/features/auth/actions/sign-up.action';
import { requestOtpAction } from '@/features/auth/actions/request-otp.action';
import { createInitialActionState } from '@/lib/actions/safe-action';

interface SignUpData {
  email: string;
  password: string;
  name: string;
}

const RESEND_COOLDOWN = 60;

const VerifyOtpPage = () => {
  const router = useRouter();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);
  const [signUpData, setSignUpData] = useState<SignUpData | null>(null);
  const [isResending, setIsResending] = useState(false);

  const [signUpState, signUpFormAction, isSigningUp] = useActionState(
    signUpAction,
    createInitialActionState(),
  );

  useEffect(() => {
    const savedData = sessionStorage.getItem('signUpData');
    if (savedData) {
      setSignUpData(JSON.parse(savedData));
    } else {
      router.push('/sign-up');
    }
  }, [router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((c) => c - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Xử lý kết quả đăng ký
  useEffect(() => {
    if (signUpState.eventId === 0) return;

    if (signUpState.ok) {
      sessionStorage.removeItem('signUpData');
      sessionStorage.setItem(
        'signUpSuccess',
        'Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.',
      );
      router.push('/sign-in');
      return;
    }

    setError(signUpState.message);
  }, [signUpState.eventId, signUpState.ok, signUpState.message, router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otp.length !== 6) {
      setError('Vui lòng nhập đủ 6 ký tự mã xác minh');
      return;
    }

    if (!signUpData) {
      setError('Không tìm thấy thông tin đăng ký');
      return;
    }

    const fd = new FormData();
    fd.append('email', signUpData.email);
    fd.append('password', signUpData.password);
    fd.append('name', signUpData.name);
    fd.append('otp', otp);
    startTransition(() => signUpFormAction(fd));
  };

  const handleResendOtp = async () => {
    setError(null);
    setSuccessMsg(null);

    if (!signUpData) {
      setError('Không tìm thấy thông tin đăng ký');
      return;
    }

    setIsResending(true);

    const fd = new FormData();
    fd.append('email', signUpData.email);

    const result = await requestOtpAction(createInitialActionState(), fd);

    setIsResending(false);

    if (result.ok) {
      setSuccessMsg('Mã xác minh mới đã được gửi đến email của bạn.');
      setCountdown(RESEND_COOLDOWN);
    } else {
      setError(result.message);
    }
  };

  const isLoading = isSigningUp || isResending;

  return (
    <div className='flex min-h-screen'>
      <div className='flex w-full flex-col justify-center px-8 md:w-1/2 md:px-16 lg:px-24'>
        <div className='mx-auto w-full max-w-md'>
          <h1 className='mb-4 text-center text-3xl font-semibold text-gray-900'>
            Xác minh email
          </h1>

          <p className='mb-8 text-center text-sm text-gray-500'>
            Vui lòng nhập mã xác minh{' '}
            <span className='font-semibold text-gray-700'>
              đã được gửi đến email của bạn
            </span>{' '}
            để hoàn tất đăng ký.
          </p>

          {error && (
            <div className='mb-4 rounded-md bg-red-50 p-3 text-sm text-red-500'>
              {error}
            </div>
          )}

          {successMsg && (
            <div className='mb-4 rounded-md bg-green-50 p-3 text-sm text-green-600'>
              {successMsg}
            </div>
          )}

          <form
            className='space-y-6'
            onSubmit={handleVerify}
          >
            <div className='flex justify-center'>
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(value) => setOtp(value)}
                disabled={isLoading}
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

            <Button
              type='submit'
              className='bg-primary text-primary-foreground hover:bg-primary/90 w-full py-5'
              disabled={isLoading}
            >
              {isSigningUp ? (
                <>
                  <Loader className='mr-2 h-4 w-4 animate-spin' />
                  Đang xác minh...
                </>
              ) : (
                'Xác minh'
              )}
            </Button>
          </form>

          <div className='mt-4 text-center text-sm text-gray-600'>
            Không nhận được mã?{' '}
            <button
              onClick={handleResendOtp}
              disabled={isLoading || countdown > 0}
              className='text-primary hover:underline disabled:opacity-50'
            >
              {countdown > 0 ? `Gửi lại (${countdown}s)` : 'Gửi lại'}
            </button>
          </div>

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
      </div>

      <div className='relative hidden w-1/2 md:block'>
        <Image
          src='/pexels-photo-4723162.jpeg'
          alt='Friends'
          fill
          sizes='1'
          className='object-cover'
          priority
        />
      </div>
    </div>
  );
};

export default VerifyOtpPage;
