'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Package,
  AlertTriangle,
  LayoutGrid,
  CheckCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  fetchProductStatistics,
  type ProductStatistics,
} from '@/features/admin/services/dashboard.service';

const PIE_COLORS = [
  '#ff786c',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
];

const formatPrice = (v: number) =>
  v.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const ProductStatisticsPage = () => {
  const router = useRouter();
  const [stats, setStats] = useState<ProductStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductStatistics()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    {
      title: 'Tổng sản phẩm',
      value: loading ? '—' : (stats?.totalProducts ?? 0).toLocaleString(),
      subtitle: 'Tất cả sản phẩm trong hệ thống',
      icon: Package,
      color: 'text-blue-500',
    },
    {
      title: 'Danh mục',
      value: loading ? '—' : (stats?.totalCategories ?? 0).toLocaleString(),
      subtitle: 'Tổng số danh mục sản phẩm',
      icon: LayoutGrid,
      color: 'text-purple-500',
    },
    {
      title: 'Đang hoạt động',
      value: loading ? '—' : (stats?.activeProducts ?? 0).toLocaleString(),
      subtitle: 'Sản phẩm đang được bán',
      icon: CheckCircle,
      color: 'text-green-500',
    },
    {
      title: 'Sắp hết hàng',
      value: loading ? '—' : (stats?.lowStockCount ?? 0).toLocaleString(),
      subtitle: 'Biến thể dưới ngưỡng tồn kho',
      icon: AlertTriangle,
      color: 'text-rose-500',
    },
  ];

  const categoryChartData = (stats?.categoriesWithCount ?? [])
    .filter((c) => c.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount)
    .slice(0, 8)
    .map((c) => ({ name: c.name, value: c.productCount }));

  return (
    <main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      {/* Header */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Thống kê sản phẩm
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Theo dõi tình trạng hàng tồn kho và hiệu suất danh mục sản phẩm.
          </p>
        </div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin'>Admin &gt;</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/sales/products'>
                Sản phẩm &gt;
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage className='text-primary font-semibold'>
                Thống kê
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* KPI Cards */}
      <section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {kpis.map((item) => {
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
                <Icon className={`h-5 w-5 ${item.color}`} />
              </div>
              {loading ? (
                <Loader2 className='mt-3 h-6 w-6 animate-spin text-gray-400' />
              ) : (
                <p className='mt-3 text-2xl font-bold text-gray-900'>
                  {item.value}
                </p>
              )}
              <p className='mt-1 text-xs text-gray-500'>{item.subtitle}</p>
            </div>
          );
        })}
      </section>

      {/* Charts row */}
      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Category breakdown bar chart */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Sản phẩm theo danh mục
            </h2>
            <p className='text-xs text-gray-500'>
              Số lượng sản phẩm trong từng danh mục
            </p>
          </div>
          {loading ? (
            <div className='flex h-56 items-center justify-center'>
              <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
            </div>
          ) : categoryChartData.length === 0 ? (
            <div className='flex h-56 items-center justify-center text-sm text-gray-400'>
              Không có dữ liệu danh mục
            </div>
          ) : (
            <ResponsiveContainer
              width='100%'
              height={220}
            >
              <BarChart
                data={categoryChartData}
                margin={{ top: 4, right: 8, left: 0, bottom: 40 }}
              >
                <CartesianGrid
                  strokeDasharray='3 3'
                  stroke='#f0f0f0'
                />
                <XAxis
                  dataKey='name'
                  tick={{ fontSize: 11 }}
                  angle={-30}
                  textAnchor='end'
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(v: any) => {
                    const safeValue = typeof v === 'number' ? v : 0;
                    return [safeValue, 'Sản phẩm'];
                  }}
                  contentStyle={{ fontSize: 12 }}
                />
                <Bar
                  dataKey='value'
                  name='Sản phẩm'
                  radius={[4, 4, 0, 0]}
                >
                  {categoryChartData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={PIE_COLORS[i % PIE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Phân bổ danh mục
            </h2>
            <p className='text-xs text-gray-500'>
              Tỷ lệ sản phẩm theo danh mục
            </p>
          </div>
          {loading ? (
            <div className='flex h-56 items-center justify-center'>
              <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
            </div>
          ) : categoryChartData.length === 0 ? (
            <div className='flex h-56 items-center justify-center text-sm text-gray-400'>
              Không có dữ liệu
            </div>
          ) : (
            <ResponsiveContainer
              width='100%'
              height={220}
            >
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx='50%'
                  cy='45%'
                  innerRadius={50}
                  outerRadius={80}
                  dataKey='value'
                  nameKey='name'
                  paddingAngle={2}
                >
                  {categoryChartData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={PIE_COLORS[i % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: any) => {
                    const safeValue = typeof v === 'number' ? v : 0;
                    return [safeValue, 'Sản phẩm'];
                  }}
                  contentStyle={{ fontSize: 12 }}
                />
                <Legend
                  iconSize={10}
                  wrapperStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Bottom row */}
      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Low stock alerts table */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Cảnh báo tồn kho thấp
              </h2>
              <p className='text-xs text-gray-500'>Các biến thể sắp hết hàng</p>
            </div>
            {(stats?.lowStockCount ?? 0) > 0 && (
              <Badge
                variant='destructive'
                className='text-xs'
              >
                {stats?.lowStockCount} biến thể
              </Badge>
            )}
          </div>
          {loading ? (
            <div className='flex h-40 items-center justify-center'>
              <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
            </div>
          ) : (stats?.lowStockVariants ?? []).length === 0 ? (
            <div className='flex h-40 items-center justify-center text-sm text-green-600'>
              ✓ Tất cả biến thể đều đủ hàng
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Biến thể</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead className='text-right'>Tồn kho</TableHead>
                    <TableHead className='text-right'>Ngưỡng</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(stats?.lowStockVariants ?? []).map((v) => (
                    <TableRow key={v.variantId}>
                      <TableCell className='font-medium'>{v.name}</TableCell>
                      <TableCell className='text-xs text-gray-500'>
                        {v.sku ?? '—'}
                      </TableCell>
                      <TableCell className='text-right'>
                        <Badge
                          variant={v.stock === 0 ? 'destructive' : 'outline'}
                          className='text-xs'
                        >
                          {v.stock}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right text-xs text-gray-500'>
                        {v.lowStockThreshold}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Recent products table */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                Sản phẩm mới nhất
              </h2>
              <p className='text-xs text-gray-500'>10 sản phẩm gần đây</p>
            </div>
            <button
              onClick={() => router.push('/admin/sales/products')}
              className='text-primary flex items-center gap-1 text-xs hover:underline'
            >
              Xem tất cả <ExternalLink className='h-3 w-3' />
            </button>
          </div>
          {loading ? (
            <div className='flex h-40 items-center justify-center'>
              <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
            </div>
          ) : (stats?.recentProducts ?? []).length === 0 ? (
            <div className='flex h-40 items-center justify-center text-sm text-gray-400'>
              Chưa có sản phẩm nào
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên sản phẩm</TableHead>
                    <TableHead className='text-right'>Giá</TableHead>
                    <TableHead className='text-right'>Trạng thái</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(stats?.recentProducts ?? []).map((p) => (
                    <TableRow
                      key={p.productId}
                      className='cursor-pointer hover:bg-gray-50'
                      onClick={() =>
                        router.push(`/admin/sales/products/${p.productId}`)
                      }
                    >
                      <TableCell className='max-w-36 truncate font-medium'>
                        {p.name}
                      </TableCell>
                      <TableCell className='text-right text-xs'>
                        {formatPrice(p.basePrice)}
                      </TableCell>
                      <TableCell className='text-right'>
                        <Badge
                          variant={p.isActive ? 'default' : 'outline'}
                          className='text-xs'
                        >
                          {p.isActive ? 'Đang bán' : 'Ẩn'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default ProductStatisticsPage;

