import { Suspense } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import HeaderAuth from '@/components/common/header/Auththencation';
import CartIcon from '@/components/common/header/CartIcon';
import WishlistHeaderIcon from '@/components/common/header/WishlistHeaderIcon';
import HeaderNavigation from '@/components/common/header/HeaderNavigation';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Best sellers', href: '/best-sellers' },
  { label: 'New releases', href: '/new-releases' },
  { label: 'Our Products', href: '/products' },
  { label: 'Promotions', href: 'account/vouchers' },
  { label: 'Contact Us', href: '/contact' },
];

const Header = () => {
  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-sm'>
      <HeaderNavigation
        navItems={navItems}
        logo={
          <Link
            href='/'
            className='flex items-center gap-2'
          >
            <div className='flex h-8 w-14 items-center justify-center rounded-lg bg-linear-to-br from-orange-400 to-pink-500'>
              <span className='text-lg font-bold text-white'>Omni</span>
            </div>
            <span className='text-xl font-bold text-gray-800'>Shop</span>
          </Link>
        }
        rightActions={
          <>
            <WishlistHeaderIcon />
            <CartIcon />
            <Suspense fallback={<SignInButton />}>
              <HeaderAuth />
            </Suspense>
          </>
        }
      />
    </header>
  );
};

const SignInButton = () => {
  return (
    <Link href='/sign-in'>
      <Button
        variant='outline'
        size='sm'
        className='w-19'
      >
        Sign in
      </Button>
    </Link>
  );
};

export { SignInButton };
export default Header;

