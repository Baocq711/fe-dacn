'use client';

import * as React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import VirtualTryOnDialog from '@/features/product/components/VirtualTryOnDialog';
import { getMyProfile } from '@/features/user/services/user.service';

interface VirtualTryOnTriggerProps {
  variant: 'button' | 'icon';
  productName: string;
  clothImageUrl: string;
  slug: string;
}

export default function VirtualTryOnTrigger({
  variant,
  productName,
  clothImageUrl,
  slug,
}: VirtualTryOnTriggerProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [isChecking, setIsChecking] = React.useState(false);

  const handleClick = async () => {
    if (isChecking) return;
    setIsChecking(true);
    try {
      const profile = await getMyProfile();
      if (!profile) {
        toast.error('Vui lòng đăng nhập để sử dụng tính năng thử đồ ảo');
        router.push(`/sign-in?redirect=/products/${slug}`);
        return;
      }
      setOpen(true);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      {variant === 'icon' ? (
        <button
          onClick={handleClick}
          disabled={isChecking}
          className='absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70 disabled:opacity-60'
          aria-label='Thử đồ ảo'
          title='Thử đồ ảo'
        >
          {isChecking ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Sparkles className='h-4 w-4' />
          )}
        </button>
      ) : (
        <Button
          variant='secondary'
          className='h-12 w-full rounded-full'
          onClick={handleClick}
          disabled={isChecking}
        >
          {isChecking ? (
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
          ) : (
            <Sparkles className='mr-2 h-4 w-4' />
          )}
          Thử đồ ảo
        </Button>
      )}

      <VirtualTryOnDialog
        productName={productName}
        clothImageUrl={clothImageUrl}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
