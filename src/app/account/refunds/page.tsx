import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import RefundsCustomer from '@/components/account/RefundsCustomer';

export const metadata = { title: 'Yêu cầu hoàn trả - OmniShop' };

export default function RefundsPage() {
  return (
    <div className='mr-2 ml-4 h-full min-w-0 rounded-lg bg-white p-6 shadow-md'>
      <Suspense
        fallback={
          <div className='flex items-center justify-center py-16'>
            <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
          </div>
        }
      >
        <RefundsCustomer />
      </Suspense>
    </div>
  );
}
