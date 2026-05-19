'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { Copy, Check, Loader2, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { fetchActivePromotions } from '@/features/product/services/promotion.service';
import type { Promotion } from '@/features/product/types/promotion.types';
import { Button } from '../ui/button';

type TabValue = 'ALL' | 'active' | 'expired';

const STATUS_TABS: { label: string; value: TabValue }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Đang hoạt động', value: 'active' },
  { label: 'Đã hết hạn', value: 'expired' },
];

function isExpired(endDate?: string | null): boolean {
  if (!endDate) return false;
  return new Date(endDate) < new Date();
}

function formatDiscount(p: Promotion): string {
  if (p.discountType === 'percentage') return `Giảm ${p.discountValue}%`;
  return `Giảm ${p.discountValue.toLocaleString('vi-VN')}₫`;
}

const VouchersCustomer = () => {
  const [activeTab, setActiveTab] = useState<TabValue>('ALL');
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchActivePromotions()
      .then(setPromotions)
      .catch(() => toast.error('Không thể tải danh sách voucher'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = promotions.filter((p) => {
    const expired = isExpired(p.endDate);
    if (activeTab === 'active') return !expired;
    if (activeTab === 'expired') return expired;
    return true;
  });

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      toast.success(`Đã sao chép mã: ${code}`);
      setTimeout(() => setCopiedCode(null), 2000);
    });
  };

  return (
    <div className='flex flex-col md:flex-row'>
      {/* left side - voucher list */}
      <div className='w-full border-r md:w-4/5 md:pr-6'>
        <div className='flex flex-col gap-4'>
          <div className='space-y-1'>
            <h1 className='text-2xl font-bold'>My Vouchers</h1>
            <p className='text-gray-600'>Các voucher đang có hiệu lực.</p>
          </div>
          {/* Tabs */}
          <div className='flex flex-wrap gap-2'>
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === tab.value
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className='flex justify-center py-10'>
            <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
          </div>
        ) : filtered.length === 0 ? (
          <p className='py-10 text-center text-gray-500'>
            Không có voucher nào.
          </p>
        ) : (
          <div className='mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {filtered.map((promo) => {
              const expired = isExpired(promo.endDate);
              return (
                <Card
                  key={promo.promotionId}
                  className={`w-full ${expired ? 'opacity-60' : ''}`}
                >
                  <CardHeader className='pb-2'>
                    <div className='flex items-center gap-2'>
                      <Tag className='h-5 w-5 text-orange-500' />
                      <h2 className='text-lg font-semibold'>{promo.name}</h2>
                    </div>
                    <span
                      className={`w-fit rounded-full px-2 py-0.5 text-xs font-medium ${
                        expired
                          ? 'border border-red-400 text-red-500'
                          : 'border border-green-500 text-green-600'
                      }`}
                    >
                      {expired ? 'Hết hạn' : 'Đang hoạt động'}
                    </span>
                  </CardHeader>
                  <CardContent className='flex flex-col gap-1 pb-2 text-sm text-gray-700'>
                    <p className='font-semibold text-orange-600'>
                      {formatDiscount(promo)}
                    </p>
                    {promo.minOrderAmount != null &&
                      promo.minOrderAmount > 0 && (
                        <p>
                          Đơn tối thiểu:{' '}
                          {promo.minOrderAmount.toLocaleString('vi-VN')}₫
                        </p>
                      )}
                    {promo.maxDiscountAmount != null && (
                      <p>
                        Giảm tối đa:{' '}
                        {promo.maxDiscountAmount.toLocaleString('vi-VN')}₫
                      </p>
                    )}
                    {promo.description && (
                      <p className='text-gray-500'>{promo.description}</p>
                    )}
                    <p className='text-xs text-gray-400'>
                      HSD:{' '}
                      {promo.endDate
                        ? new Date(promo.endDate).toLocaleDateString('vi-VN')
                        : '—'}
                    </p>
                  </CardContent>
                  {promo.couponCode && (
                    <CardFooter className='pt-2'>
                      <div className='flex w-full items-center justify-between rounded border border-dashed border-orange-300 bg-orange-50 px-3 py-1.5'>
                        <span className='font-mono text-sm font-semibold tracking-wider text-orange-700'>
                          {promo.couponCode}
                        </span>
                        <Button
                          onClick={() => handleCopy(promo.couponCode!)}
                          className='ml-2 text-orange-500 hover:text-orange-700'
                          aria-label='Sao chép mã'
                        >
                          {copiedCode === promo.couponCode ? (
                            <Check className='h-4 w-4' />
                          ) : (
                            <Copy className='h-4 w-4' />
                          )}
                        </Button>
                      </div>
                    </CardFooter>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* right side */}
      <div className='mt-6 w-full md:mt-0 md:w-1/5 md:pl-6'>
        <div className='rounded-lg'>
          <h3 className='mb-2 flex items-center gap-2 text-lg font-medium text-gray-800'>
            Cần hỗ trợ?
          </h3>
          <p className='mb-4 text-sm text-gray-600'>
            Truy cập{' '}
            <a
              href='#'
              className='text-primary hover:underline'
            >
              Trung tâm Hỗ trợ
            </a>{' '}
            hoặc liên hệ chúng tôi để được giúp đỡ.
          </p>
          <button className='text-primary hover:underline'>
            Bài viết hỗ trợ
          </button>
        </div>
      </div>
    </div>
  );
};

export default VouchersCustomer;
