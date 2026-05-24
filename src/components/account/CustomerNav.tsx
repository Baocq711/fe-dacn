'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  User,
  Gift,
  Ticket,
  Heart,
  Receipt,
  Wallet,
  Settings,
} from 'lucide-react';

const navItems = [
  { label: 'Hồ sơ', href: '/account', icon: User },
  // { label: 'Điểm thưởng', href: '/account/rewards', icon: Gift },
  { label: 'Mã giảm giá', href: '/account/vouchers', icon: Ticket },
  { label: 'Danh sách yêu thích', href: '/account/wishlist', icon: Heart },
  { label: 'Đơn hàng', href: '/account/orders', icon: Receipt },
  // { label: 'Hoàn tiền', href: '/account/refunds', icon: Wallet },
  { label: 'Cài đặt', href: '/account/settings', icon: Settings },
];

const CustomerSidebar = () => {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (!pathname) return false;
    // Exact match for /account, startsWith for sub-pages
    if (href === '/account') {
      return pathname === '/account' || pathname === '/account/profile';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className='h-full w-full bg-white p-4 md:ml-4 md:w-64 md:rounded-lg md:shadow-md'>
      <h3 className='mb-4 text-xl font-semibold'>Tài khoản của tôi</h3>

      <nav>
        <ul className='space-y-2'>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className='h-4 w-4' />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default CustomerSidebar;
