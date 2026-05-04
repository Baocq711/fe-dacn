import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import RewardManagement from '@/features/loyalty/components/RewardManagement';

export const metadata = {
  title: 'Quản Lý Điểm Thưởng | Admin',
  description: 'Tra cứu, điều chỉnh điểm thưởng và xem lịch sử giao dịch',
};

export default function RewardsPage() {
  return (
    <main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Quản Lý Điểm Thưởng
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Tra cứu số dư và lịch sử điểm của khách hàng, điều chỉnh điểm thủ
            công và xem cấu hình hệ thống.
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
                Điểm thưởng
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className='mt-6'>
        <RewardManagement />
      </div>
    </main>
  );
}
