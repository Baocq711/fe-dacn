'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  KeyRound,
  ShoppingCart,
  Clock,
  Loader2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  fetchAdminDashboardStats,
  type AdminDashboardStats,
} from '@/features/admin/services/dashboard.service';

const ComingSoon = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) => (
  <div className='flex h-60 flex-col items-center justify-center gap-2 text-center'>
    <div className='rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500'>
      Phase 2
    </div>
    <p className='text-sm font-semibold text-gray-700'>{title}</p>
    <p className='text-xs text-gray-400'>{subtitle}</p>
  </div>
);

const quickActions = [
  { label: 'User Management', href: '/admin/users' },
  { label: 'Role Management', href: '/admin/roles' },
  { label: 'Department Management', href: '/admin/department' },
  { label: 'Account Settings', href: '/admin/account' },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDashboardStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const dashboardStats = [
    {
      title: 'Total Orders',
      value: loading ? '—' : (stats?.totalOrders ?? 0).toLocaleString(),
      trend: loading ? '...' : `${stats?.completedOrders ?? 0} completed`,
      icon: ShoppingCart,
      trendColor: 'text-emerald-600',
    },
    {
      title: 'Pending Orders',
      value: loading ? '—' : (stats?.pendingOrders ?? 0).toLocaleString(),
      trend: loading ? '...' : `${stats?.returnedOrders ?? 0} returned`,
      icon: Clock,
      trendColor: 'text-amber-600',
    },
    {
      title: 'Active Roles',
      value: '—',
      trend: 'Phase 2 — role management endpoint required',
      icon: BadgeCheck,
      trendColor: 'text-gray-400',
    },
    {
      title: 'Pending Access Requests',
      value: '—',
      trend: 'Phase 2 — access request endpoint required',
      icon: KeyRound,
      trendColor: 'text-gray-400',
    },
  ];

  return (
    <div className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>Admin Dashboard</h1>
          <p className='mt-1 text-sm text-gray-500'>
            Tổng quan về hoạt động và hiệu suất của hệ thống
          </p>
        </div>

        <div className='flex flex-wrap gap-2'>
          {quickActions.map((action) => (
            <Button
              key={action.href}
              asChild
              size='sm'
              variant='outline'
            >
              <Link href={action.href}>{action.label}</Link>
            </Button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {dashboardStats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className='rounded-xl border border-gray-200 bg-linear-to-br from-white to-sky-50/40 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className='h-5 w-5 text-sky-600' />
              </div>
              {loading &&
              (item.title === 'Total Orders' ||
                item.title === 'Pending Orders') ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 text-2xl font-bold text-gray-900'>
                  {item.value}
                </p>
              )}
              <p className={`mt-1 text-xs ${item.trendColor}`}>{item.trend}</p>
            </div>
          );
        })}
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* User Growth Trend — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Xu hướng tăng trưởng người dùng
            </h2>
            <p className='text-xs text-gray-500'>
              Số lượng người dùng đăng ký theo thời gian
            </p>
          </div>
          <ComingSoon
            title='User growth trend not available'
            subtitle='Requires user registration time-series endpoint'
          />
        </div>

        {/* Role Coverage — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Người dùng đã được phân vai trò
            </h2>
            <p className='text-xs text-gray-500'>
              Số lượng người dùng theo từng vai trò
            </p>
          </div>
          <ComingSoon
            title='Role coverage not available'
            subtitle='Requires role assignment aggregation endpoint'
          />
        </div>
      </section>

      {/* Permission Approval Queue — Phase 2 */}
      <section className='mt-6 rounded-xl border border-gray-200 p-4'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <h2 className='text-base font-semibold text-gray-900'>
              Hàng đợi phê duyệt quyền
            </h2>
            <p className='text-xs text-gray-500'>
              Các yêu cầu truy cập và thay đổi quyền gần đây
            </p>
          </div>
          <div className='rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500'>
            Phase 2
          </div>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Yêu Cầu</TableHead>
                <TableHead>Quyền Được Yêu Cầu</TableHead>
                <TableHead>Người Yêu Cầu</TableHead>
                <TableHead>Vai Trò</TableHead>
                <TableHead className='text-right'>Ưu Tiên</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell
                  colSpan={5}
                  className='py-8 text-center text-sm text-gray-400'
                >
                  Hàng đợi yêu cầu quyền — Phase 2 (requires access request
                  management endpoint)
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
