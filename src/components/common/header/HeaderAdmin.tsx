'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Bell, ChevronDown, LogOut, User2Icon } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const navItems = [
  { label: 'Dashboard', href: '/admin/dashboard' },
  // { label: 'Đơn hàng', href: '/admin/orders' },
  {
    label: 'Admin Configuration',
    href: '/',
    hasSubmenu: true,
    submenu: [
      { label: 'Role Management', href: '/admin/roles' },
      { label: 'User Management', href: '/admin/users' },
    ],
  },
  {
    label: 'Sales',
    href: '/admin/sales/dashboard',
    hasSubmenu: true,
    submenu: [
      { label: 'Sales Dashboard', href: '/admin/sales/dashboard' },
      { label: 'Orders Management', href: '/admin/sales/orders' },
      { label: 'Vouchers Management', href: '/admin/sales/vouchers' },
      { label: 'Products Management', href: '/admin/sales/products' },
    ],
  },
  {
    label: 'Accountant',
    href: '/',
    hasSubmenu: true,
    submenu: [
      { label: 'Product Statistics', href: '/admin/sales/products/statistics' },
      { label: 'Revenue Statistics', href: '/admin/sales/revenue' },
      { label: 'Invoice Management', href: '/admin/sales/invoices' },
    ],
  },
];

const HeaderAdmin = () => {
  const router = useRouter();
  const pathname = usePathname() || '';
  const isAuthenticated = true;
  const user = { name: 'Admin', avatar: '' } as {
    name?: string;
    avatar?: string;
  } | null;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const isPathActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    const { signOutAction } =
      await import('@/features/auth/actions/sign-out.action');
    await signOutAction();
    router.push('/sign-in');
  };

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white'>
      <div className='container mx-auto flex h-16 items-center justify-between px-4'>
        {/* Logo */}
        <Link
          href='/'
          className='flex items-center gap-2'
        >
          <div className='flex h-8 w-14 items-center justify-center rounded-lg bg-linear-to-br from-orange-400 to-pink-500'>
            <span className='text-lg font-bold text-white'>Omni</span>
          </div>
          <span className='text-xl font-bold text-gray-800'>Shop</span>
        </Link>

        {/* Navigation */}
        <nav className='hidden items-center gap-12 md:flex'>
          {navItems.map((item) => (
            <div
              key={item.label}
              className='relative flex items-center gap-2'
            >
              {(() => {
                const isSubmenuActive =
                  item.hasSubmenu &&
                  item.submenu?.some((subItem) => isPathActive(subItem.href));
                const isItemActive = item.hasSubmenu
                  ? Boolean(isSubmenuActive)
                  : isPathActive(item.href);

                return (
                  <>
                    <Link
                      href={item.href}
                      className={`text-sm font-medium transition-colors hover:text-gray-900 ${
                        isItemActive ? 'text-primary' : 'text-gray-600'
                      }`}
                    >
                      {item.label}
                    </Link>
                    {item.hasSubmenu && (
                      <>
                        <Button
                          type='button'
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setCollapsed((prev) => {
                              const isOpen = !!prev[item.label];
                              // If already open, close it. Otherwise open this and close others.
                              return isOpen ? {} : { [item.label]: true };
                            });
                          }}
                          aria-expanded={!!collapsed[item.label]}
                          aria-label={
                            collapsed[item.label]
                              ? `Collapse ${item.label}`
                              : `Expand ${item.label}`
                          }
                          className='border-none bg-transparent p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        >
                          <ChevronDown
                            className={`h-5 w-5 transition-transform ${
                              collapsed[item.label] ? 'rotate-180' : ''
                            }`}
                          />
                        </Button>
                        {collapsed[item.label] && (
                          <div className='absolute top-full left-0 z-50 mt-2 w-48 rounded-md border bg-white shadow-lg'>
                            {item.submenu?.map((subItem) =>
                              (() => {
                                const isSubItemActive = isPathActive(
                                  subItem.href,
                                );

                                return (
                                  <Link
                                    key={subItem.label}
                                    href={subItem.href}
                                    className={`block px-4 py-2 text-sm hover:bg-gray-100 ${
                                      isSubItemActive
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'text-gray-600'
                                    }`}
                                  >
                                    {subItem.label}
                                  </Link>
                                );
                              })(),
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </>
                );
              })()}
            </div>
          ))}
        </nav>

        {/* Right Side */}
        <div className='flex items-center gap-4'>
          <div className='relative hidden md:block'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder='Search..'
              className='w-48 rounded-full bg-gray-100 pl-9 text-sm'
            />
          </div>

          <Button
            variant='ghost'
            size='icon'
            className='relative'
          >
            <Bell className='h-5 w-5 text-gray-600' />
          </Button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  className='flex items-center gap-1 p-1'
                >
                  <Avatar className='h-8 w-8'>
                    <AvatarImage
                      src={user?.avatar}
                      alt={user?.name}
                    />
                    <AvatarFallback className='bg-teal-500 text-white'>
                      {user?.name?.charAt(0) ?? 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className='h-4 w-4 text-gray-600' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='w-48'
              >
                <DropdownMenuItem asChild>
                  <Link href='/admin/account'>
                    <User2Icon className='mr-2 h-4 w-4' />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                {/* <DropdownMenuItem asChild>
                  <Link href='/account/orders'>My Orders</Link>
                </DropdownMenuItem> */}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className='relative cursor-pointer text-red-500'
                  onClick={handleSignOut}
                >
                  Sign out
                  <LogOut className='h-4 w-4' />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href='/sign-in'>
              <Button
                variant='outline'
                size='sm'
                className='relative'
              >
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default HeaderAdmin;
