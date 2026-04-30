import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { getOptionalSessionUser } from '@/lib/auth/session-user';
import { SignInButton } from '@/components/common/header/Header';
import { cn } from '@/lib/utils';

const HeaderAuth = async () => {
  const user = await getOptionalSessionUser();

  if (!user) {
    return <SignInButton />;
  }

  const handleSignOut = async () => {
    'use server';
    const { signOutAction } =
      await import('@/features/auth/actions/sign-out.action');
    await signOutAction();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: 'ghost' }),
          'flex items-center gap-1 p-1',
        )}
      >
        <Avatar className='h-8 w-8'>
          <AvatarImage
            src={user?.avatar}
            alt={user?.name}
          />
          <AvatarFallback
            className='bg-teal-500 text-white'
            delayMs={100}
          >
            {user?.name?.charAt(0) ?? 'U'}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className='h-4 w-4 text-gray-600' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='z-51 w-48'
      >
        <DropdownMenuItem asChild>
          <Link href='/account'>My Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/account/orders'>My Orders</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/account/wishlist'>Wishlist</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='cursor-pointer text-red-500'
          onClick={handleSignOut}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default HeaderAuth;
