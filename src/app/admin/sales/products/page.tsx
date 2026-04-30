import ProductTable from '@/features/product/components/product-table';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";

const ProductListPage = () => {
  return (
    <main className='bg-white mt-6 flex gap-6 px-2 py-4 rounded-lg shadow'>
      <div className='flex flex-1 flex-col gap-6'>
        <div className='flex items-center justify-between w-full pr-4'>
          <div className='whitespace-nowrap'>
              <h1 className='text-2xl font-bold p-4'>
                  Product Management
              </h1>
              <p className='text-gray-600 ml-4'>
                  This is where you can manage products.
              </p>
          </div>

          <Breadcrumb>
              <BreadcrumbList>
                  <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home &gt;</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Admin &gt;</BreadcrumbLink>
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
