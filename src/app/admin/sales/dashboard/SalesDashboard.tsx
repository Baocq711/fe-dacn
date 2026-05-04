'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CreditCard,
  PackageCheck,
  ShoppingCart,
  Truck,
  Loader2,
  ArrowRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  fetchSalesDashboardStats,
  fetchPaymentMethodCounts,
  fetchRevenueTrend,
  fetchRecentOrders,
  type SalesDashboardStats,
  type PaymentMethodCounts,
  type RevenueTrendPoint,
} from '@/features/admin/services/dashboard.service';
import type { Order } from '@/features/order/types/order.types';

const statusConfig = {
  pending: { label: 'Chờ xử lý', color: '#f59e0b' },
  confirmed: { label: 'Đã xác nhận', color: '#3b82f6' },
  packing: { label: 'Đóng gói', color: '#8b5cf6' },
  delivering: { label: 'Đang giao', color: '#6366f1' },
  completed: { label: 'Hoàn thành', color: '#22c55e' },
  cancelled: { label: 'Đã hủy', color: '#9ca3af' },
  returned: { label: 'Hoàn trả', color: '#ef4444' },
} satisfies ChartConfig;

const PAYMENT_FILLS: Record<string, string> = {
  cod: '#f97316',
  bank_transfer: '#22c55e',
  credit_card: '#3b82f6',
  e_wallet: '#8b5cf6',
  vnpay: '#ec4899',
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'COD',
  bank_transfer: 'Chuyển khoản',
  credit_card: 'Thẻ tín dụng',
  e_wallet: 'Ví điện tử',
  vnpay: 'VNPay',
};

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
  packing: 'Đóng gói',
  delivering: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Hoàn trả',
  refunded: 'Đã hoàn tiền',
};

const PERIOD_OPTIONS = [
  { label: '7 ngày', value: 7 },
  { label: '30 ngày', value: 30 },
  { label: '90 ngày', value: 90 },
];

const SalesDashboard = () => {
  const [stats, setStats] = useState<SalesDashboardStats | null>(null);
  const [pmCounts, setPmCounts] = useState<PaymentMethodCounts | null>(null);
  const [trend, setTrend] = useState<RevenueTrendPoint[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [period, setPeriod] = useState(30);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingTrend, setLoadingTrend] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    setLoadingStats(true);
    Promise.all([fetchSalesDashboardStats(), fetchPaymentMethodCounts()])
      .then(([s, pm]) => {
        setStats(s);
        setPmCounts(pm);
      })
      .finally(() => setLoadingStats(false));

    fetchRecentOrders(8)
      .then(setRecentOrders)
      .finally(() => setLoadingOrders(false));
  }, []);

  useEffect(() => {
    setLoadingTrend(true);
    fetchRevenueTrend(period)
      .then(setTrend)
      .finally(() => setLoadingTrend(false));
  }, [period]);

  const counts = stats?.orderCounts;
  const onlineShare =
    pmCounts && pmCounts.total > 0
      ? (((pmCounts.total - pmCounts.cod) / pmCounts.total) * 100).toFixed(1) +
        '%'
      : '—';
  const fulfillmentRate =
    counts && counts.total > 0
      ? ((counts.completed / counts.total) * 100).toFixed(1) + '%'
      : '—';

  const statCards = [
    {
      title: 'Tổng đơn hàng',
      value: loadingStats ? '—' : (counts?.total ?? 0).toLocaleString('vi-VN'),
      sub: loadingStats ? '...' : `${counts?.pending ?? 0} đang chờ`,
      icon: ShoppingCart,
      color: 'text-sky-600',
      bg: 'to-sky-50/40',
    },
    {
      title: 'Đơn hoàn thành',
      value: loadingStats
        ? '—'
        : (counts?.completed ?? 0).toLocaleString('vi-VN'),
      sub: loadingStats ? '...' : `${counts?.cancelled ?? 0} đã hủy`,
      icon: PackageCheck,
      color: 'text-emerald-600',
      bg: 'to-emerald-50/40',
    },
    {
      title: 'Tỷ lệ hoàn thành',
      value: loadingStats ? '—' : fulfillmentRate,
      sub: loadingStats ? '...' : `${counts?.delivering ?? 0} đang giao`,
      icon: Truck,
      color: 'text-violet-600',
      bg: 'to-violet-50/40',
    },
    {
      title: 'Thanh toán online',
      value: loadingStats ? '—' : onlineShare,
      sub: loadingStats
        ? '...'
        : `${pmCounts ? pmCounts.total - pmCounts.cod : 0} đơn online`,
      icon: CreditCard,
      color: 'text-rose-600',
      bg: 'to-rose-50/40',
    },
  ];

  const orderStatusData = counts
    ? Object.entries(statusConfig)
        .map(([key, cfg]) => ({
          status: cfg.label,
          value: counts[key as keyof typeof counts] as number,
          fill: cfg.color,
        }))
        .filter((d) => d.value > 0)
    : [];

  const paymentData = pmCounts
    ? Object.keys(PAYMENT_FILLS)
        .map((key) => ({
          name: PAYMENT_LABELS[key] ?? key,
          value: pmCounts[key as keyof PaymentMethodCounts] as number,
          fill: PAYMENT_FILLS[key],
        }))
        .filter((d) => d.value > 0)
    : [];

  const paymentPieConfig = Object.fromEntries(
    Object.entries(PAYMENT_LABELS).map(([key, label]) => [
      key,
      { label, color: PAYMENT_FILLS[key] },
    ]),
  ) satisfies ChartConfig;

  return (
    <div className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>Sales Dashboard</h1>
          <p className='mt-1 text-sm text-gray-500'>
            Hiệu suất bán hàng, xu hướng doanh thu và phân tích đơn hàng
          </p>
        </div>
        <div className='flex flex-wrap gap-2'>
          <Button
            asChild
            size='sm'
            variant='outline'
          >
            <Link href='/admin/sales/orders'>Đơn hàng</Link>
          </Button>
          <Button
            asChild
            size='sm'
            variant='outline'
          >
            <Link href='/admin/sales/products'>Sản phẩm</Link>
          </Button>
          <Button
            asChild
            size='sm'
            variant='outline'
          >
            <Link href='/admin/sales/revenue'>Doanh thu</Link>
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`rounded-xl border border-gray-200 bg-linear-to-br from-white ${item.bg} p-4`}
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
                  {item.value}
                </p>
              )}
              <p className='mt-1 text-xs text-gray-500'>{item.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Revenue trend + Order status */}
      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Revenue Trend */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Xu hướng đơn hàng
              </h2>
              <p className='text-xs text-gray-500'>Số đơn theo ngày</p>
            </div>
            <div className='flex gap-1'>
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    period === opt.value
                      ? 'bg-sky-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {loadingTrend ? (
            <div className='flex h-60 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : (
            <ResponsiveContainer
              width='100%'
              height={240}
            >
              <LineChart
                data={trend}
                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray='3 3'
                  stroke='#f0f0f0'
                />
                <XAxis
                  dataKey='date'
                  tick={{ fontSize: 11 }}
                  interval={period === 7 ? 0 : period === 30 ? 4 : 13}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(v: any) => {
                    const safeValue = typeof v === 'number' ? v : 0;
                    return [safeValue, 'Đơn hàng'];
                  }}
                  labelStyle={{ fontSize: 12 }}
                  contentStyle={{ fontSize: 12 }}
                />
                <Line
                  type='monotone'
                  dataKey='orders'
                  stroke='#0ea5e9'
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Order Status Pie */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Phân bổ trạng thái
            </h2>
            <p className='text-xs text-gray-500'>Tỷ lệ đơn theo trạng thái</p>
          </div>
          {loadingStats ? (
            <div className='flex h-60 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : (
            <ChartContainer
              config={statusConfig}
              className='h-60 w-full'
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey='status' />}
                />
                <Pie
                  data={orderStatusData}
                  dataKey='value'
                  nameKey='status'
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {orderStatusData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={entry.fill}
                    />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey='status' />}
                />
              </PieChart>
            </ChartContainer>
          )}
        </div>
      </section>

      {/* Payment method breakdown + Recent orders */}
      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Payment Methods Pie */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Phương thức thanh toán
            </h2>
            <p className='text-xs text-gray-500'>Phân bổ theo kênh</p>
          </div>
          {loadingStats ? (
            <div className='flex h-60 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : (
            <ChartContainer
              config={paymentPieConfig}
              className='h-60 w-full'
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey='name' />}
                />
                <Pie
                  data={paymentData}
                  dataKey='value'
                  nameKey='name'
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {paymentData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.fill}
                    />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent nameKey='name' />} />
              </PieChart>
            </ChartContainer>
          )}
        </div>

        {/* Recent Orders Table */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Đơn hàng gần đây
              </h2>
              <p className='text-xs text-gray-500'>8 đơn hàng mới nhất</p>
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
                  <TableHead>Ngày</TableHead>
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
                      Chưa có đơn hàng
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
                          ? new Date(order.createdAt).toLocaleDateString(
                              'vi-VN',
                            )
                          : '—'}
                      </TableCell>
                      <TableCell className='text-sm font-medium'>
                        {order.finalAmount != null
                          ? order.finalAmount.toLocaleString('vi-VN') + ' ₫'
                          : '—'}
                      </TableCell>
                      <TableCell className='text-sm text-gray-600 uppercase'>
                        {order.paymentMethod ?? '—'}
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
        </div>
      </section>

      {/* Summary stats by order status */}
      <section className='mt-6 rounded-xl border border-gray-200 p-4'>
        <h2 className='mb-4 text-base font-semibold text-gray-900'>
          Tổng hợp trạng thái đơn hàng
        </h2>
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7'>
          {Object.entries(statusConfig).map(([key, cfg]) => {
            const count = counts?.[key as keyof typeof counts] as
              | number
              | undefined;
            return (
              <div
                key={key}
                className='rounded-lg border border-gray-100 bg-gray-50 p-3 text-center'
              >
                <p className='text-lg font-bold text-gray-900'>
                  {loadingStats ? (
                    <Loader2 className='mx-auto h-4 w-4 animate-spin text-gray-400' />
                  ) : (
                    (count ?? 0).toLocaleString('vi-VN')
                  )}
                </p>
                <p className='mt-0.5 text-xs text-gray-500'>{cfg.label}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default SalesDashboard;
