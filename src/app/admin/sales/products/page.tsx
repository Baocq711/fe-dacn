import ProductTable from '@/features/product/components/product-table';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';

const ProductListPage = () => {
  return (
    <main className='mt-6 flex gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='flex flex-1 flex-col gap-6'>
        <div className='flex w-full items-center justify-between pr-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-4 text-2xl font-bold'>Product Management</h1>
            <p className='ml-4 text-gray-600'>
              This is where you can manage products.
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
              {/* <BreadcrumbItem>
                      <BreadcrumbLink href="/admin/sales/products">
                          Sales &gt;
                      </BreadcrumbLink>
                  </BreadcrumbItem> */}
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Products Management
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <section className='p-5'>
          <ProductTable />
        </section>
      </div>
    </main>
  );
};

export default ProductListPage;
