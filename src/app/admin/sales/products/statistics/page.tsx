'use client';

import { useEffect, useState } from 'react';
import {
  Package,
  DollarSign,
  ShoppingCart,
  LayoutGrid,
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

const ProductStatisticsPage = () => {
  const [stats, setStats] = useState<SalesDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesDashboardStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    {
      title: 'Total Products',
      value: loading ? '—' : (stats?.totalProducts ?? 0).toLocaleString(),
      subtitle: loading ? '...' : `${stats?.totalCategories ?? 0} categories`,
      icon: Package,
    },
    {
      title: 'Total Categories',
      value: loading ? '—' : (stats?.totalCategories ?? 0).toLocaleString(),
      subtitle: 'Active product categories',
      icon: LayoutGrid,
    },
    {
      title: 'Total Revenue',
      value: '—',
      subtitle: 'Phase 2 — requires payment aggregation',
      icon: DollarSign,
    },
    {
      title: 'Units Sold',
      value: '—',
      subtitle: 'Phase 2 — requires order item aggregation',
      icon: ShoppingCart,
    },
  ];

  return (
    <main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Product Statistics
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Track product performance, sales trend, and inventory health.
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
              <BreadcrumbLink href='/admin/sales/products'>
                Products &gt;
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage className='text-primary font-semibold'>
                Statistics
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
              className='rounded-xl border border-gray-200 bg-linear-to-br from-white to-rose-50/30 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className='h-5 w-5 text-rose-500' />
              </div>
              {loading &&
              (item.title === 'Total Products' ||
                item.title === 'Total Categories') ? (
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
        {/* Revenue & Orders Trend — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Revenue &amp; Orders Trend
            </h2>
            <p className='text-xs text-gray-500'>Last 6 months performance</p>
          </div>
          <ComingSoon
            title='Monthly product trend not available'
            subtitle='Requires backend time-series aggregation endpoint'
          />
        </div>

        {/* Inventory Status — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Inventory Status
            </h2>
            <p className='text-xs text-gray-500'>Distribution by stock level</p>
          </div>
          <ComingSoon
            title='Inventory breakdown not available'
            subtitle='Requires inventory aggregation endpoint'
          />
        </div>
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        {/* Top Categories — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Top Categories
            </h2>
            <p className='text-xs text-gray-500'>Units sold by category</p>
          </div>
          <ComingSoon
            title='Category sales data not available'
            subtitle='Requires order item aggregation by category'
          />
        </div>

        {/* Top Selling Products — Phase 2 */}
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Top Selling Products
            </h2>
            <p className='text-xs text-gray-500'>
              Best sellers by volume and revenue
            </p>
          </div>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Name</TableHead>
                  <TableHead className='text-right'>Units Sold</TableHead>
                  <TableHead className='text-right'>Revenue</TableHead>
                  <TableHead className='text-right'>Growth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className='py-8 text-center text-sm text-gray-400'
                  >
                    Top product ranking — Phase 2 (requires order item
                    aggregation endpoint)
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

export default ProductStatisticsPage;
