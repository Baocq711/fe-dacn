'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Clock,
  Package,
  RotateCcw,
  Loader2,
  ArrowRight,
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
import { listOrders } from '@/features/order/services/order.service';
import type { Order } from '@/features/order/types/order.types';

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packing: 'bg-purple-100 text-purple-800',
  delivering: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-700',
  returned: 'bg-red-100 text-red-800',
  refunded: 'bg-orange-100 text-orange-800',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đang đóng gói',
  delivering: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Đã trả hàng',
  refunded: 'Đã hoàn tiền',
};

const quickActions = [
  { label: 'Người dùng', href: '/admin/users' },
  { label: 'Vai trò', href: '/admin/roles' },
  { label: 'Quyền hạn', href: '/admin/permissions' },
  { label: 'Tài khoản', href: '/admin/account' },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    fetchAdminDashboardStats()
      .then(setStats)
      .finally(() => setLoadingStats(false));

    listOrders({ limit: 8, page: 1, orderBy: 'createdAt', order: 0 })
      .then((res) => setRecentOrders(res.orders ?? []))
      .finally(() => setLoadingOrders(false));
  }, []);

  const statCards = [
    {
      title: 'Tổng đơn hàng',
      value: stats?.totalOrders ?? 0,
      sub: `${stats?.completedOrders ?? 0} hoàn thành`,
      icon: ShoppingCart,
      color: 'text-sky-600',
      bg: 'from-white to-sky-50/40',
      href: '/admin/sales/orders',
    },
    {
      title: 'Đơn chờ xử lý',
      value: stats?.pendingOrders ?? 0,
      sub: 'Cần xác nhận',
      icon: Clock,
      color: 'text-amber-600',
      bg: 'from-white to-amber-50/40',
      href: '/admin/sales/orders',
    },
    {
      title: 'Tổng sản phẩm',
      value: stats?.totalProducts ?? 0,
      sub: `${stats?.totalCategories ?? 0} danh mục`,
      icon: Package,
      color: 'text-emerald-600',
      bg: 'from-white to-emerald-50/40',
      href: '/admin/sales/products',
    },
    {
      title: 'Đơn hoàn trả',
      value: stats?.returnedOrders ?? 0,
      sub: 'Cần xem xét',
      icon: RotateCcw,
      color: 'text-rose-600',
      bg: 'from-white to-rose-50/40',
      href: '/admin/sales/orders',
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
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className={`rounded-xl border border-gray-200 bg-linear-to-br ${item.bg} p-4 transition-shadow hover:shadow-md`}
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className={`h-5 w-5 ${item.color}`} />
              </div>
              {loadingStats ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 text-2xl font-bold text-gray-900'>
                  {item.value.toLocaleString('vi-VN')}
                </p>
              )}
              <p className='mt-1 text-xs text-gray-500'>{item.sub}</p>
            </Link>
          );
        })}
      </section>

      {/* Recent Orders */}
      <section className='mt-6 rounded-xl border border-gray-200 p-4'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <h2 className='text-base font-semibold text-gray-900'>
              Đơn hàng gần đây
            </h2>
            <p className='text-xs text-gray-500'>
              8 đơn hàng mới nhất trong hệ thống
            </p>
          </div>
          <Button
            asChild
            size='sm'
            variant='outline'
          >
            <Link
              href='/admin/sales/orders'
              className='flex items-center gap-1'
            >
              Xem tất cả
              <ArrowRight className='h-3.5 w-3.5' />
            </Link>
          </Button>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead>Tổng tiền</TableHead>
                <TableHead>Thanh toán</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingOrders ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='py-8 text-center'
                  >
                    <Loader2 className='mx-auto h-5 w-5 animate-spin text-gray-400' />
                  </TableCell>
                </TableRow>
              ) : recentOrders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='py-8 text-center text-sm text-gray-400'
                  >
                    Chưa có đơn hàng nào
                  </TableCell>
                </TableRow>
              ) : (
                recentOrders.map((order) => (
                  <TableRow
                    key={order.orderId}
                    className='hover:bg-gray-50'
                  >
                    <TableCell>
                      <Link
                        href={`/admin/sales/orders/${order.orderId}`}
                        className='font-mono text-xs text-sky-600 hover:underline'
                      >
                        {order.orderId.slice(0, 12)}…
                      </Link>
                    </TableCell>
                    <TableCell className='text-sm text-gray-600'>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </TableCell>
                    <TableCell className='text-sm font-medium'>
                      {order.finalAmount != null
                        ? order.finalAmount.toLocaleString('vi-VN') + ' ₫'
                        : '—'}
                    </TableCell>
                    <TableCell className='text-sm text-gray-600'>
                      {order.paymentMethod?.toUpperCase() ?? '—'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
                      >
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Quick links to sub-sections */}
      <section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        {[
          {
            title: 'Quản lý đơn hàng',
            desc: 'Xem và cập nhật trạng thái đơn hàng',
            href: '/admin/sales/orders',
          },
          {
            title: 'Quản lý sản phẩm',
            desc: 'Danh sách sản phẩm, thêm mới, chỉnh sửa',
            href: '/admin/sales/products',
          },
          {
            title: 'Báo cáo doanh thu',
            desc: 'Doanh thu, xu hướng, phương thức thanh toán',
            href: '/admin/sales/revenue',
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className='flex items-center justify-between rounded-xl border border-gray-200 p-4 transition-shadow hover:shadow-md'
          >
            <div>
              <p className='text-sm font-semibold text-gray-800'>
                {item.title}
              </p>
              <p className='mt-0.5 text-xs text-gray-500'>{item.desc}</p>
            </div>
            <ArrowRight className='h-4 w-4 text-gray-400' />
          </Link>
        ))}
      </section>
    </div>
  );
};

export default AdminDashboard;
