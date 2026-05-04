'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownCircle,
  CircleDollarSign,
  Download,
  Loader2,
  ReceiptText,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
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
  fetchPaymentMethodCounts,
  fetchRevenueReport,
  type PaymentMethodCounts,
  type RevenueReport,
} from '@/features/admin/services/dashboard.service';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatVND = (v: number) =>
  v.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const formatShort = (v: number): string => {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return String(v);
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đang đóng gói',
  delivering: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Hoàn hàng',
  refunded: 'Đã hoàn tiền',
};

const STATUS_VARIANT: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  completed: 'default',
  cancelled: 'destructive',
  refunded: 'destructive',
  returned: 'outline',
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'COD',
  bank_transfer: 'Chuyển khoản',
  credit_card: 'Thẻ tín dụng',
  e_wallet: 'Ví điện tử',
  vnpay: 'VNPay',
};

const PAYMENT_COLORS = ['#f97316', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];

const PERIOD_OPTIONS = [
  { label: '7 ngày', value: 7 },
  { label: '30 ngày', value: 30 },
  { label: '90 ngày', value: 90 },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

const RevenuePage = () => {
  const [period, setPeriod] = useState<7 | 30 | 90>(30);
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [pmCounts, setPmCounts] = useState<PaymentMethodCounts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchRevenueReport(period), fetchPaymentMethodCounts()])
      .then(([r, pm]) => {
        setReport(r);
        setPmCounts(pm);
      })
      .finally(() => setLoading(false));
  }, [period]);

  const paymentMethods = pmCounts
    ? Object.keys(PAYMENT_LABELS)
        .map((key, i) => ({
          name: PAYMENT_LABELS[key],
          value: pmCounts[key as keyof PaymentMethodCounts] as number,
          color: PAYMENT_COLORS[i],
        }))
        .filter((p) => p.value > 0)
    : [];

  const exportCSV = useCallback(() => {
    if (!report) return;
    const rows = [
      ['Ngay', 'Doanh thu (VND)', 'So don'],
      ...report.trendData.map((r) => [r.date, r.revenue, r.orders]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doanh-thu-${period}-ngay.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [report, period]);

  const kpis = [
    {
      title: 'Doanh thu gộp',
      value: report ? formatVND(report.grossRevenue) : '—',
      sub: report ? `${report.orderCount} đơn hàng` : '...',
      icon: CircleDollarSign,
      color: 'text-emerald-600',
    },
    {
      title: 'Doanh thu ròng',
      value: report ? formatVND(report.netRevenue) : '—',
      sub: report ? `Sau hoàn tiền` : '...',
      icon: TrendingUp,
      color: 'text-blue-600',
    },
    {
      title: 'Đã hoàn tiền',
      value: report ? formatVND(report.refundedAmount) : '—',
      sub: report ? `${report.refundedCount} đơn hoàn` : '...',
      icon: ArrowDownCircle,
      color: 'text-red-500',
    },
    {
      title: 'Giá trị đơn TB',
      value: report ? formatVND(report.aov) : '—',
      sub: 'Average Order Value',
      icon: ReceiptText,
      color: 'text-purple-600',
    },
  ];

  return (
    <main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      {/* Header */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Báo cáo doanh thu
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Theo dõi tăng trưởng doanh thu, phương thức thanh toán và tình trạng
            đơn hàng.
          </p>
        </div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>Trang chủ &gt;</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin'>Admin &gt;</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/sales/orders'>
                Bán hàng &gt;
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage className='text-primary font-semibold'>
                Doanh thu
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Period + Export */}
      <div className='mt-4 flex flex-wrap items-center gap-2'>
        {PERIOD_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            size='sm'
            variant={period === opt.value ? 'default' : 'outline'}
            onClick={() => setPeriod(opt.value as 7 | 30 | 90)}
          >
            {opt.label}
          </Button>
        ))}
        <div className='ml-auto flex items-center gap-2'>
          {loading && (
            <Loader2 className='h-4 w-4 animate-spin text-gray-400' />
          )}
          <Button
            size='sm'
            variant='outline'
            onClick={exportCSV}
            disabled={loading || !report}
          >
            <Download className='mr-1 h-4 w-4' />
            Xuất CSV
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className='mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className='rounded-xl border border-gray-200 bg-linear-to-br from-white to-slate-50 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className={`h-5 w-5 ${item.color}`} />
              </div>
              {loading ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 truncate text-xl font-bold text-gray-900'>
                  {item.value}
                </p>
              )}
              <p className='mt-1 text-xs text-gray-400'>{item.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Trend + Payment Mix */}
      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Area chart – revenue trend */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Xu hướng doanh thu
              </h2>
              <p className='text-xs text-gray-500'>
                Doanh thu và số đơn hàng theo ngày
              </p>
            </div>
            <ShoppingCart className='h-5 w-5 text-gray-300' />
          </div>
          {loading ? (
            <div className='flex h-56 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : !report || report.trendData.every((d) => d.revenue === 0) ? (
            <div className='flex h-56 items-center justify-center text-sm text-gray-400'>
              Chưa có dữ liệu doanh thu trong kỳ này.
            </div>
          ) : (
            <ResponsiveContainer
              width='100%'
              height={220}
            >
              <AreaChart
                data={report.trendData}
                margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id='revGrad'
                    x1='0'
                    y1='0'
                    x2='0'
                    y2='1'
                  >
                    <stop
                      offset='5%'
                      stopColor='#22c55e'
                      stopOpacity={0.3}
                    />
                    <stop
                      offset='95%'
                      stopColor='#22c55e'
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray='3 3'
                  stroke='#f0f0f0'
                />
                <XAxis
                  dataKey='date'
                  tick={{ fontSize: 11 }}
                  interval={Math.floor(report.trendData.length / 7)}
                />
                <YAxis
                  tickFormatter={formatShort}
                  tick={{ fontSize: 11 }}
                  width={48}
                />
                <Tooltip
                  formatter={(value: any, name: any) => {
                    const safeValue = typeof value === 'number' ? value : 0;
                    const safeName = typeof name === 'string' ? name : '';
                    return safeName === 'revenue'
                      ? [formatVND(safeValue), 'Doanh thu']
                      : [safeValue, 'Đơn hàng'];
                  }}
                />
                <Area
                  type='monotone'
                  dataKey='revenue'
                  stroke='#22c55e'
                  strokeWidth={2}
                  fill='url(#revGrad)'
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie – Payment Mix */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Phương thức thanh toán
            </h2>
            <p className='text-xs text-gray-500'>Tỷ lệ theo phương thức</p>
          </div>
          {loading ? (
            <div className='flex h-56 items-center justify-center'>
              <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
            </div>
          ) : paymentMethods.length === 0 ? (
            <div className='flex h-56 items-center justify-center text-sm text-gray-400'>
              Không có dữ liệu.
            </div>
          ) : (
            <ResponsiveContainer
              width='100%'
              height={220}
            >
              <PieChart>
                <Pie
                  data={paymentMethods}
                  dataKey='value'
                  nameKey='name'
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {paymentMethods.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.color ?? PAYMENT_COLORS[i % PAYMENT_COLORS.length]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: any) => {
                    const safeValue = typeof v === 'number' ? v : 0;
                    return [safeValue, 'Đơn'];
                  }}
                />
                <Legend
                  iconType='circle'
                  iconSize={8}
                  formatter={(value) => (
                    <span className='text-xs text-gray-600'>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Status Breakdown Table */}
      <section className='mt-6 rounded-xl border border-gray-200 p-4'>
        <div className='mb-4'>
          <h2 className='text-base font-semibold text-gray-900'>
            Phân tích theo trạng thái đơn hàng
          </h2>
          <p className='text-xs text-gray-500'>
            Số đơn và doanh thu phân theo trạng thái trong {period} ngày qua
          </p>
        </div>
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trạng thái</TableHead>
                <TableHead className='text-right'>Số đơn</TableHead>
                <TableHead className='text-right'>Doanh thu</TableHead>
                <TableHead className='text-right'>% doanh thu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className='py-8 text-center'
                  >
                    <Loader2 className='mx-auto h-6 w-6 animate-spin text-gray-400' />
                  </TableCell>
                </TableRow>
              ) : !report || report.statusBreakdown.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className='py-8 text-center text-sm text-gray-400'
                  >
                    Chưa có đơn hàng trong kỳ này.
                  </TableCell>
                </TableRow>
              ) : (
                report.statusBreakdown.map((row) => {
                  const pct =
                    report.grossRevenue > 0
                      ? ((row.revenue / report.grossRevenue) * 100).toFixed(1)
                      : '0.0';
                  return (
                    <TableRow key={row.status}>
                      <TableCell>
                        <Badge
                          variant={STATUS_VARIANT[row.status] ?? 'secondary'}
                        >
                          {STATUS_LABELS[row.status] ?? row.status}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right'>{row.count}</TableCell>
                      <TableCell className='text-right font-mono text-sm'>
                        {formatVND(row.revenue)}
                      </TableCell>
                      <TableCell className='text-right text-gray-500'>
                        {pct}%
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
              {report && report.statusBreakdown.length > 0 && (
                <TableRow className='border-t-2 font-semibold'>
                  <TableCell>Tổng cộng</TableCell>
                  <TableCell className='text-right'>
                    {report.orderCount}
                  </TableCell>
                  <TableCell className='text-right font-mono text-sm'>
                    {formatVND(report.grossRevenue)}
                  </TableCell>
                  <TableCell className='text-right'>100%</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
};

export default RevenuePage;
