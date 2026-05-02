'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Pie, PieChart, Cell } from 'recharts';
import {
  CircleDollarSign,
  PackageCheck,
  ShoppingCart,
  Truck,
  TrendingUp,
  Loader2,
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
  type SalesDashboardStats,
} from '@/features/admin/services/dashboard.service';

const statusConfig = {
  pending: { label: 'Pending', color: '#f59e0b' },
  packing: { label: 'Processing', color: '#8b5cf6' },
  shipping: { label: 'Shipping', color: '#3b82f6' },
  completed: { label: 'Completed', color: '#22c55e' },
} satisfies ChartConfig;

const quickActions = [
  { label: 'Orders Management', href: '/admin/sales/orders' },
  { label: 'Products Management', href: '/admin/sales/products' },
  { label: 'Vouchers Management', href: '/admin/sales/vouchers' },
  { label: 'Revenue Analytics', href: '/admin/sales/revenue' },
];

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

const SalesDashboard = () => {
  const [stats, setStats] = useState<SalesDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesDashboardStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const counts = stats?.orderCounts;
  const inTransit = counts?.delivering ?? 0;
  const processing = (counts?.confirmed ?? 0) + (counts?.packing ?? 0);
  const fulfillmentRate =
    counts && counts.total > 0
      ? ((counts.completed / counts.total) * 100).toFixed(1) + '%'
      : '—';

  const statCards = [
    {
      title: 'Total Orders',
      value: loading ? '—' : (counts?.total ?? 0).toLocaleString(),
      trend: loading ? '...' : `${counts?.pending ?? 0} pending`,
      icon: ShoppingCart,
    },
    {
      title: 'Completed Deliveries',
      value: loading ? '—' : (counts?.completed ?? 0).toLocaleString(),
      trend: loading ? '...' : `${counts?.cancelled ?? 0} cancelled`,
      icon: PackageCheck,
    },
    {
      title: 'Fulfillment Rate',
      value: loading ? '—' : fulfillmentRate,
      trend: loading ? '...' : `${inTransit} in transit`,
      icon: Truck,
    },
    {
      title: 'Net Revenue',
      value: '—',
      trend: 'Aggregation coming soon',
      icon: CircleDollarSign,
    },
  ];

  const orderStatus = [
    {
      status: 'Pending',
      value: counts?.pending ?? 0,
      fill: 'var(--color-pending)',
    },
    { status: 'Processing', value: processing, fill: 'var(--color-packing)' },
    { status: 'Shipping', value: inTransit, fill: 'var(--color-shipping)' },
    {
      status: 'Completed',
      value: counts?.completed ?? 0,
      fill: 'var(--color-completed)',
    },
  ];

  return (
    <div className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>Sales Dashboard</h1>
          <p className='mt-1 text-sm text-gray-500'>
            Sales performance overview, order status and best-selling products.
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
            <div
              key={item.title}
              className='rounded-xl border border-gray-200 bg-linear-to-br from-white to-rose-50/30 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className='h-5 w-5 text-rose-600' />
              </div>
              {loading ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 text-2xl font-bold text-gray-900'>
                  {item.value}
                </p>
              )}
              <p className='mt-1 text-xs text-emerald-600'>{item.trend}</p>
            </div>
          );
        })}
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Revenue & Orders Trend — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Revenue &amp; Orders Trend
              </h2>
              <p className='text-xs text-gray-500'>Monthly breakdown</p>
            </div>
            <div className='flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500'>
              <TrendingUp className='h-3.5 w-3.5' />
              Phase 2
            </div>
          </div>
          <ComingSoon
            title='Monthly trend not available'
            subtitle='Backend aggregation endpoint required'
          />
        </div>

        {/* Order Status Mix — real data */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Order Status Mix
            </h2>
            <p className='text-xs text-gray-500'>
              Current distribution by processing stage
            </p>
          </div>

          {loading ? (
            <div className='flex h-60 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : (
            <ChartContainer
              config={statusConfig}
              className='h-70 w-full'
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey='status' />}
                />
                <Pie
                  data={orderStatus}
                  dataKey='value'
                  nameKey='status'
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {orderStatus.map((entry) => (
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

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Revenue by Channel — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Revenue by Channel
            </h2>
            <p className='text-xs text-gray-500'>
              Sales contribution across channels
            </p>
          </div>
          <ComingSoon
            title='Channel data not available'
            subtitle='Channel revenue requires backend aggregation'
          />
        </div>

        {/* Top Selling Products — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Top Selling Products
            </h2>
            <p className='text-xs text-gray-500'>
              Best-selling products by units and revenue
            </p>
          </div>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className='text-right'>Units Sold</TableHead>
                  <TableHead className='text-right'>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className='py-8 text-center text-sm text-gray-400'
                  >
                    Sales aggregation by product — Phase 2 (requires backend
                    endpoint)
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SalesDashboard;
