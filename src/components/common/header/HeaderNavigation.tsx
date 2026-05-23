'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const NotificationBell = dynamic(
  () => import('@/features/notification/components/NotificationBell'),
  { ssr: false },
);

interface NavItem {
  label: string;
  href: string;
}

interface HeaderNavigationProps {
  navItems: NavItem[];
  logo: React.ReactNode;
  rightActions: React.ReactNode;
}

const HeaderNavigation = ({
  navItems,
  logo,
  rightActions,
}: HeaderNavigationProps) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  return (
    <>
      <div className='container mx-auto flex h-16 items-center justify-between px-4'>
        {/* Logo */}
        {logo}

        {/* Navigation - Desktop */}
        <nav className='hidden items-center gap-1 lg:flex'>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Side */}
        <div className='flex items-center gap-2'>
          {/* Search - Desktop */}
          <div className='relative hidden md:block'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder='Search..'
              className='w-48 rounded-full bg-gray-100 pl-9 text-sm transition-all duration-300 focus:w-64'
            />
          </div>

          {/* Notifications */}
          {/* <NotificationBell /> */}

          {/* Server-rendered actions (wishlist, cart, auth) */}
          {rightActions}

          {/* Mobile menu toggle */}
          <Button
            variant='ghost'
            size='icon'
            className='lg:hidden'
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label='Toggle menu'
          >
            {mobileMenuOpen ? (
              <X className='h-5 w-5' />
            ) : (
              <Menu className='h-5 w-5' />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className='border-t bg-white lg:hidden'>
          <nav className='container mx-auto flex flex-col px-4 py-3'>
            {/* Mobile Search */}
            <div className='relative mb-3 md:hidden'>
              <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
              <Input
                type='text'
                placeholder='Search..'
                className='w-full rounded-full bg-gray-100 pl-9 text-sm'
              />
            </div>

            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
};

export default HeaderNavigation;
