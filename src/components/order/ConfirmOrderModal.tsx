'use client';

import Image from 'next/image';
import { CircleCheckBig } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

type OrderItem = {
  name: string;
  quantity: number;
  price: number;
  image?: string;
};

type ConfirmOrderModalProps = {
  orderId: string;
  customerName: string;
  paymentMethodLabel: string;
  orderDate: string;
  items: OrderItem[];
  totalAmount: number;
  redirectCountdown: number;
  onViewOrder: () => void;
  onContinueShopping: () => void;
};

export default function ConfirmOrderModal({
  orderId,
  customerName,
  paymentMethodLabel,
  orderDate,
  items,
  totalAmount,
  redirectCountdown,
  onViewOrder,
  onContinueShopping,
}: ConfirmOrderModalProps) {
  return (
    <Card className='w-full border-0 shadow-none'>
      <CardHeader className='flex flex-col items-center gap-3 pb-2'>
        <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
          <CircleCheckBig className='h-8 w-8 text-green-600' />
        </div>
        <h3 className='text-center text-2xl font-bold text-green-600'>
          Đặt hàng thành công!
        </h3>
        <p className='text-center text-sm text-gray-600'>
          Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đang được xử lý.
        </p>
        <p className='text-center text-sm text-gray-500'>
          Tự động chuyển hướng sau{' '}
          <span className='text-primary font-semibold'>
            {redirectCountdown}
          </span>{' '}
          giây
        </p>
      </CardHeader>
      <CardContent className='p-6 pt-2'>
        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Ngày đặt</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>{orderDate}</p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Khách hàng</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>{customerName}</p>
            </div>
          </div>
        </div>

        <div className='mb-4 border-b pb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Thanh toán</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>{paymentMethodLabel}</p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Mã đơn</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>{orderId}</p>
            </div>
          </div>
        </div>

        <div className='mb-4 border-b pb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Tổng tiền</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                {totalAmount.toLocaleString('vi-VN')}đ
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <h5 className='mb-4 font-semibold text-gray-600'>Sản phẩm đã mua</h5>
          <ScrollArea className='h-64'>
            <div className='space-y-4 p-1'>
              {items.map((item, index) => (
                <div
                  key={index}
                  className='flex items-center justify-between'
                >
                  <div className='flex items-center'>
                    <Image
                      src={
                        item.image || 'https://via.placeholder.com/60?text=Item'
                      }
                      alt={item.name}
                      width={64}
                      height={64}
                      className='h-16 w-16 rounded object-cover'
                      unoptimized
                    />
                  </div>
                  <div className='mx-4 flex-1'>
                    <p className='font-medium'>{item.name}</p>
                    <p className='text-sm text-gray-600'>
                      Số lượng: {item.quantity}
                    </p>
                  </div>
                  <p className='font-semibold'>
                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className='flex flex-row gap-3 border-t pt-4'>
          <Button
            className='bg-primary hover:bg-primary/90 mx-auto block text-white'
            onClick={onViewOrder}
          >
            Xem đơn hàng ngay
          </Button>
          <Button
            variant='outline'
            className='mx-auto block'
            onClick={onContinueShopping}
          >
            Tiếp tục mua sắm
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
