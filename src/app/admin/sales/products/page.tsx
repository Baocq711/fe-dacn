import { Suspense } from 'react';
import ProductTable from '@/features/product/components/product-table';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Skeleton } from '@/components/ui/skeleton';

const ProductListPage = () => {
  return (
    <main className='mt-6 flex gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='flex flex-1 flex-col gap-6'>
        <div className='flex w-full items-center justify-between pr-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-4 text-2xl font-bold'>Quản lý sản phẩm</h1>
            <p className='ml-4 text-gray-600'>
              Tìm kiếm, lọc và quản lý toàn bộ sản phẩm.
            </p>
          </div>

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/dashboard'>Admin</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/orders'>
                  Sales
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className='font-semibold'>
                  Sản phẩm
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <section className='p-5'>
          <Suspense
            fallback={
              <div className='space-y-2'>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className='h-12 w-full rounded-md'
                  />
                ))}
              </div>
            }
          >
            <ProductTable />
          </Suspense>
        </section>
      </div>
    </main>
  );
};

export default ProductListPage;
