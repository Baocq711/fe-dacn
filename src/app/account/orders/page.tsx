import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import OrderCustomer from '@/components/account/OrderCustomer';

export const metadata = { title: 'Đơn hàng của tôi - OmniShop' };

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className='flex items-center justify-center py-16'>
          <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
        </div>
      }
    >
      <OrderCustomer />
    </Suspense>
  );
}
