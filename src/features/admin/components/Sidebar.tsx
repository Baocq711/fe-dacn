'use client';

import React, { type ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  ChevronRight,
  Gauge,
  Package,
  Settings,
  ShoppingCart,
  Star,
  Tags,
  Ticket,
  Users,
} from 'lucide-react';

type SidebarSubTab = {
  name: string;
  href: string;
  icon?: ReactNode;
};

type SidebarItem = {
  name: string;
  href: string;
  icon?: ReactNode;
  ordertabs?: SidebarSubTab[];
  producttabs?: SidebarSubTab[];
};

type SidebarSections = {
  admin: SidebarItem[];
  sales: SidebarItem[];
  // accountant: SidebarItem[];
};

const configs = [
  { role: 'admin', title: 'Admin' },
  { role: 'sales', title: 'Sales' },
  // { role: 'accountant', title: 'Accountant Config' },
];

const sidebarContent: SidebarSections[] = [
  {
    admin: [
      {
        name: 'Vai trò',
        href: '/admin/roles',
        icon: <Settings className='h-4 w-4' />,
      },
      {
        name: 'Người dùng',
        href: '/admin/users',
        icon: <Users className='h-4 w-4' />,
      },
    ],
    sales: [
      {
        name: 'Sales Dashboard',
        href: '/admin/sales/dashboard',
        icon: <Gauge className='h-4 w-4' />,
      },
      {
        name: 'Đơn hàng',
        href: '/admin/sales/orders',
        // ordertabs: [
        //   // { name: 'All Orders', href: '/admin/sales/orders/all' },
        //   { name: 'Hoàn tiền', href: '/admin/sales/orders/refunds',
        //     icon: <Package className='h-4 w-4' />
        //    },
        // ],
        icon: <ShoppingCart className='h-4 w-4' />,
      },
      {
        name: 'Mã khuyến mãi',
        href: '/admin/sales/vouchers',
        icon: <Ticket className='h-4 w-4' />,
      },
      // {
      //   name: 'Điểm thưởng',
      //   href: '/admin/sales/rewards',
      //   icon: <Star className='h-4 w-4' />,
      // },
      {
        name: 'Sản phẩm',
        href: '/admin/sales/products',
        producttabs: [
          {
            name: 'Đánh giá',
            href: '/admin/sales/products/reviews',
            icon: <Star className='h-4 w-4' />,
          },
          {
            name: 'Danh mục',
            href: '/admin/sales/products/categories',
            icon: <Tags className='h-4 w-4' />,
          },
          {
            name: 'Tags',
            href: '/admin/sales/products/tag',
            icon: <Award className='h-4 w-4' />,
          },
          { name: 'Thống kê sản phẩm', href: '/admin/sales/products/statistics',
            icon: <Gauge className='h-4 w-4' />
          },
        ],
        icon: <Package className='h-4 w-4' />,
      },
      
      { name: 'Doanh thu', href: '/admin/sales/revenue',
        icon: <Gauge className='h-4 w-4' />
       },
    ],
    // accountant: [{ name: 'Quản lí hóa đơn', href: '/accountant/invoices' }],
  },
];

const SidebarAdmin = () => {
  // const itemsToShow = sidebarContent[0].admin;

  const pathname = usePathname() || '';
  const [roles, setRoles] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token =
      localStorage.getItem('accessToken') ?? localStorage.getItem('token');
    setIsAuthenticated(Boolean(token));

    const rawRole = localStorage.getItem('role');
    const rawRoles = localStorage.getItem('roles');

    let nextRoles: string[] = [];

    if (rawRoles) {
      try {
        const parsed = JSON.parse(rawRoles);
        if (Array.isArray(parsed)) {
          nextRoles = parsed.map((r) => String(r));
        } else if (typeof parsed === 'string') {
          nextRoles = [parsed];
        }
      } catch {
        nextRoles = [];
      }
    }

    if (nextRoles.length === 0 && rawRole) {
      nextRoles = [rawRole];
    }

    setRoles(nextRoles.map((r) => r.trim().toLowerCase()).filter(Boolean));
  }, []);

  const itemsToShow = React.useMemo(() => {
    if (roles.length === 0) {
      return [
        ...sidebarContent[0].admin,
        ...sidebarContent[0].sales,
        // ...sidebarContent[0].accountant,
      ];
    }
    if (roles.includes('admin')) return sidebarContent[0].admin;
    if (roles.includes('sales')) return sidebarContent[0].sales;
    // if (roles.includes('accountant')) return sidebarContent[0].accountant;
    if (!isAuthenticated) return sidebarContent[0].admin;
    return [];
  }, [isAuthenticated, roles]);

  // if (!isAuthenticated) {
  //     return (
  //         <div className='w-full lg:w-64 rounded-lg bg-white p-6'>
  //             <h2 className='text-lg font-semibold mb-4'>Admin Config</h2>
  //             <p className='text-sm text-gray-500'>Sign in to view admin menu.</p>
  //         </div>
  //     );
  // }

  // const pathname = usePathname() || '';
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const next: Record<string, boolean> = {};
    itemsToShow.forEach((item) => {
      const subtabs = item.ordertabs ?? item.producttabs ?? [];
      if (subtabs.some((s) => pathname.startsWith(s.href)))
        next[item.name] = true;
    });

    if (Object.keys(next).length === 0) return; // nothing to merge

    setExpanded((prev) => {
      // only update if there's an actual difference to avoid infinite re-renders
      let changed = false;
      const merged = { ...prev };
      for (const key of Object.keys(next)) {
        if (prev[key] !== next[key]) {
          merged[key] = next[key];
          changed = true;
        }
      }
      return changed ? merged : prev;
    });
  }, [pathname, itemsToShow]);

  return (
    <div className='mt-2 w-full self-start rounded-none bg-transparent pl-2 shadow-none lg:sticky lg:top-24 lg:w-64 lg:rounded-lg lg:bg-white lg:p-6 lg:shadow-sm'>
      {roles.length > 0 &&
        configs.map((c) => (
          <h2
            key={c.role}
            className='mb-4 text-lg font-semibold'
          >
            {c.title}
          </h2>
        ))}
      <nav className='flex flex-col items-start gap-3'>
        {itemsToShow.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const subtabs = item.ordertabs ?? item.producttabs ?? [];
          const hasSubtabs = subtabs.length > 0;
          return (
            <div
              key={item.name}
              className='w-full'
            >
              <div
                className={`flex w-full items-center justify-between rounded-md ${isActive ? 'bg-[#fff1f0]' : ''}`}
              >
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-1 items-center gap-2 rounded-md px-2 py-1 text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-lg font-semibold text-[#ff786cff]'
                      : 'text-gray-600 hover:text-[#ff786cff]'
                  }`}
                >
                  {item.icon && (
                    <span className='mr-2 inline-flex items-center'>
                      {item.icon}
                    </span>
                  )}
                  <span>{item.name}</span>
                </Link>

                {hasSubtabs && (
                  <button
                    type='button'
                    aria-expanded={!!expanded[item.name]}
                    onClick={() =>
                      setExpanded((s) => ({ ...s, [item.name]: !s[item.name] }))
                    }
                    className='px-2 py-1 text-gray-400 hover:text-gray-600'
                  >
                    <ChevronRight
                      className={`h-3.5 w-3.5 transform transition-transform ${expanded[item.name] ? 'rotate-90' : ''}`}
                    />
                  </button>
                )}
              </div>

              {hasSubtabs && expanded[item.name] && (
                <div className='mt-2 ml-6 flex flex-col gap-1'>
                  {subtabs.map((st) => (
                    <Link
                      key={st.href}
                      href={st.href}
                      className={`rounded-md px-2 py-1 text-sm ${pathname.startsWith(st.href) ? 'font-medium text-[#ff786cff]' : 'text-gray-500 hover:text-[#ff786cff]'}`}
                    >
                      {st.icon && (
                        <span className='mr-2 inline-flex items-center'>
                          {st.icon}
                        </span>
                      )}
                      {st.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
};

export default SidebarAdmin;
