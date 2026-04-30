'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import { Filter } from 'lucide-react';

const vouchers = [
  {
    id: 1,
    title: '10% Off',
    description: 'Max discount: $50',
    validUntil: '31/12/2024',
    code: 'SAVE10',
    status: 'active',
  },
  {
    id: 2,
    title: '20% Off',
    description: 'Max discount: $100',
    validUntil: '30/11/2024',
    code: 'SAVE20',
    status: 'active',
  },
  {
    id: 3,
    title: '15% Off',
    description: 'Max discount: $75',
    validUntil: '31/10/2024',
    code: 'SAVE15',
    status: 'expired',
  },
];

const STATUS_TABS = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Đang hoạt động', value: 'active' },
  { label: 'Đã hết hạn', value: 'expired' },
];
const VouchersCustomer = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [_page, setPage] = useState(1);
  const [voucherStates, setVoucherStates] = useState<
    Record<number, 'redeemed' | 'used'>
  >({});

  const handleVoucherAction = (voucher: (typeof vouchers)[number]) => {
    // Do nothing for expired or already used
    if (voucher.status === 'expired' || voucherStates[voucher.id] === 'used')
      return;

    if (voucherStates[voucher.id] === 'redeemed') {
      // mark as used
      setVoucherStates((prev) => ({ ...prev, [voucher.id]: 'used' }));
    } else {
      // mark as redeemed
      setVoucherStates((prev) => ({ ...prev, [voucher.id]: 'redeemed' }));
    }
  };

  return (
    <div className='flex flex-col md:flex-row'>
      {/* left side - voucher list */}
      <div className='w-full border-r md:w-4/5 md:pr-6'>
        <div className='flex flex-col gap-4'>
          <div className='space-y-1'>
            <h1 className='text-2xl font-bold'>My Vouchers</h1>
            <p className='text-gray-600'>Here are your available vouchers.</p>
          </div>
          <div className='flex w-full flex-col gap-3'>
            <div className='flex w-full items-center gap-2 md:w-auto'>
              <Input
                type='text'
                placeholder='Search vouchers...'
                className='mt-0 flex-1 md:w-[260px]'
              />
              <div className='hidden w-full gap-2 overflow-x-auto pb-1 md:flex md:w-auto md:flex-wrap md:justify-end md:pb-0'>
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    activeTab === tab.value
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  onClick={() => {
                    setActiveTab(tab.value);
                    setPage(1);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
              
            </div>
            
          </div>
        </div>
        <div className='mt-4 grid grid-cols-1 gap-8 md:grid-cols-3'>
          {/* Voucher list - replace with actual data */}
          {vouchers.map((voucher) => (
            <Card
              key={voucher.id}
              className='w-4xs mt-4'
            >
              <CardHeader>
                <div className='flex items-center gap-4'>
                  <h2 className='text-3xl font-semibold'>{voucher.title}</h2>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${voucher.status === 'active' ? 'border border-green-500 text-green-500' : 'border border-red-500 text-red-500'}`}
                  >
                    {voucher.status === 'active' ? 'Active' : 'Expired'}
                  </span>
                </div>
                <p className='text-sm text-gray-500'>
                  Max discount: {voucher.description.split(': ')[1]}
                </p>
              </CardHeader>
              <CardContent>
                <p>Valid until: {voucher.validUntil}</p>
                <p>Use code: {voucher.code}</p>
              </CardContent>
              <CardFooter>
                {(() => {
                  const isExpired =
                    voucher.status === 'expired' ||
                    voucherStates[voucher.id] === 'used';
                  const isRedeemed = voucherStates[voucher.id] === 'redeemed';
                  const label = isExpired
                    ? 'Expired'
                    : isRedeemed
                      ? 'Use Voucher'
                      : 'Redeem';
                  const btnClass = isExpired
                    ? 'px-4 py-2 bg-gray-300 text-gray-600 rounded cursor-not-allowed'
                    : isRedeemed
                      ? 'px-4 py-2 bg-[#ff786cff] text-white rounded'
                      : 'px-4 py-2 bg-orange-600 text-white rounded';

                  return (
                    <button
                      className={btnClass}
                      onClick={() => handleVoucherAction(voucher)}
                      disabled={isExpired}
                    >
                      {label}
                    </button>
                  );
                })()}
              </CardFooter>
            </Card>
          ))}
        </div>
        <div></div>
      </div>
      {/* right side  */}
      <div className='w-full md:w-1/5'>
        <div className='ml-6 rounded-lg'>
          <h3 className='mb-2 flex items-center gap-2 text-lg font-medium text-gray-800'>
            Need Help?
          </h3>
          <p className='mb-4 text-sm text-gray-600'>
            Visit our{' '}
            <a
              href='#'
              className='text-primary hover:underline'
            >
              Help Center
            </a>{' '}
            or contact support for assistance.
          </p>
          <button className='text-primary hover:underline'>
            Support Articles
          </button>
        </div>
      </div>
    </div>
  );
};

export default VouchersCustomer;
