'use client';

import { useEffect, useState } from 'react';
import { Cell, Pie, PieChart } from 'recharts';
import {
  CircleDollarSign,
  CreditCard,
  Percent,
  ReceiptText,
  Loader2,
} from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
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
  type SalesDashboardStats,
  type PaymentMethodCounts,
} from '@/features/admin/services/dashboard.service';

const paymentConfig = {
  cod: { label: 'COD', color: '#f97316' },
  bank_transfer: { label: 'Bank Transfer', color: '#22c55e' },
  credit_card: { label: 'Credit Card', color: '#3b82f6' },
  e_wallet: { label: 'E-Wallet', color: '#8b5cf6' },
  vnpay: { label: 'VNPay', color: '#ec4899' },
} satisfies ChartConfig;

const PAYMENT_FILLS: Record<string, string> = {
  cod: '#f97316',
  bank_transfer: '#22c55e',
  credit_card: '#3b82f6',
  e_wallet: '#8b5cf6',
  vnpay: '#ec4899',
};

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

const RevenueStatisticsPage = () => {
  const [stats, setStats] = useState<SalesDashboardStats | null>(null);
  const [pmCounts, setPmCounts] = useState<PaymentMethodCounts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchSalesDashboardStats(), fetchPaymentMethodCounts()])
      .then(([s, pm]) => {
        setStats(s);
        setPmCounts(pm);
      })
      .finally(() => setLoading(false));
  }, []);

  const counts = stats?.orderCounts;
  const refundRate =
    counts && counts.total > 0
      ? ((counts.refunded / counts.total) * 100).toFixed(1) + '%'
      : '—';
  const onlineShare =
    pmCounts && pmCounts.total > 0
      ? (((pmCounts.total - pmCounts.cod) / pmCounts.total) * 100).toFixed(1) +
        '%'
      : '—';

  const kpis = [
    {
      title: 'Total Net Revenue',
      value: '—',
      subtitle: 'Phase 2 — requires payment aggregation',
      icon: CircleDollarSign,
    },
    {
      title: 'Average Order Value',
      value: '—',
      subtitle: 'Phase 2 — requires payment aggregation',
      icon: ReceiptText,
    },
    {
      title: 'Refund Rate',
      value: loading ? '—' : refundRate,
      subtitle: loading
        ? '...'
        : `${counts?.refunded ?? 0} refunded of ${counts?.total ?? 0} orders`,
      icon: Percent,
    },
    {
      title: 'Online Payment Share',
      value: loading ? '—' : onlineShare,
      subtitle: loading
        ? '...'
        : `${pmCounts ? pmCounts.total - pmCounts.cod : '—'} online orders`,
      icon: CreditCard,
    },
  ];

  const paymentMethods = pmCounts
    ? Object.entries(PAYMENT_FILLS)
        .map(([key, fill]) => ({
          method:
            paymentConfig[key as keyof typeof paymentConfig]?.label ?? key,
          value: pmCounts[key as keyof PaymentMethodCounts] as number,
          fill,
        }))
        .filter((p) => p.value > 0)
    : [];

  const monthlySummaryNote =
    'Monthly breakdown requires backend time-series aggregation endpoint (Phase 2).';

  return (
    <main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Revenue Statistics
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Monitor revenue growth, channel contribution, and payment behavior.
          </p>
        </div>

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin'>Admin &gt;</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/sales/orders'>
                Sales &gt;
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage className='text-primary font-semibold'>
                Revenue
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* KPI cards */}
      <section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className='rounded-xl border border-gray-200 bg-gradient-to-br from-white to-cyan-50/30 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className='h-5 w-5 text-cyan-600' />
              </div>
              {loading ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 text-2xl font-bold text-gray-900'>
                  {item.value}
                </p>
              )}
              <p className='mt-1 text-xs text-emerald-600'>{item.subtitle}</p>
            </div>
          );
        })}
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Revenue Trend — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Revenue Trend
            </h2>
            <p className='text-xs text-gray-500'>
              Net revenue, orders, and refund over time
            </p>
          </div>
          <ComingSoon
            title='Monthly revenue trend not available'
            subtitle={monthlySummaryNote}
          />
        </div>

        {/* Payment Mix — real data */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Payment Mix
            </h2>
            <p className='text-xs text-gray-500'>
              Order share by payment method
            </p>
          </div>

          {loading ? (
            <div className='flex h-60 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : paymentMethods.length > 0 ? (
            <ChartContainer
              config={paymentConfig}
              className='h-[280px] w-full'
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey='method' />}
                />
                <Pie
                  data={paymentMethods}
                  dataKey='value'
                  nameKey='method'
                  innerRadius={52}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {paymentMethods.map((entry) => (
                    <Cell
                      key={entry.method}
                      fill={entry.fill}
                    />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey='method' />}
                />
              </PieChart>
            </ChartContainer>
          ) : (
            <ComingSoon
              title='No payment data'
              subtitle='No orders found or all counts are zero'
            />
          )}
        </div>
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Sales Channels — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Sales Channels
            </h2>
            <p className='text-xs text-gray-500'>
              Revenue contribution by channel
            </p>
          </div>
          <ComingSoon
            title='Channel data not available'
            subtitle='Channel revenue requires backend aggregation'
          />
        </div>

        {/* Monthly Summary — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Monthly Summary
            </h2>
            <p className='text-xs text-gray-500'>
              Gross revenue, refunds, net revenue and margin
            </p>
          </div>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className='text-right'>Gross</TableHead>
                  <TableHead className='text-right'>Refund</TableHead>
                  <TableHead className='text-right'>Net</TableHead>
                  <TableHead className='text-right'>Margin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='py-8 text-center text-sm text-gray-400'
                  >
                    Monthly aggregation — Phase 2 (requires backend time-series
                    endpoint)
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
    </main>
  );
};

export default RevenueStatisticsPage;
