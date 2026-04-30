'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/features/account/context/wishlist-context';

const WishlistHeaderIcon = () => {
  const { ids } = useWishlist();
  const count = ids.size;

  return (
    <Link href='/account/wishlist'>
      <Button
        variant='ghost'
        size='icon'
        className='relative'
      >
        <Heart className='h-5 w-5 text-gray-600' />
        {count > 0 && (
          <span className='absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white'>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </Button>
    </Link>
  );
};

export default WishlistHeaderIcon;

