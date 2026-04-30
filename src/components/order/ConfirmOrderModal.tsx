'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

type OrderItem = {
  name: string;
  quantity: number;
  price: number;
};

type OrderDetails = {
  orderNumber: string;
  customerName: string;
  orderDate: string;
  shippingAddress?: string;
  paymentMethod: string;
  items: OrderItem[];
  totalAmount: number;
};

export default function ConfirmOrderModal({
  orderDetails,
  onContinue,
}: {
  orderDetails: OrderDetails;
  onContinue?: () => void;
}) {
  return (
    <Card className='w-full'>
      <CardHeader className='flex flex-col items-center'>
        <h3 className='text-center text-xl font-semibold'>
          Order {orderDetails.orderNumber} Details
        </h3>
      </CardHeader>
      <CardContent className='p-6'>
        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Order Date</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                {orderDetails.orderDate}
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Customer</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                {orderDetails.customerName}
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4 border-b pb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Payment Method</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                {orderDetails.paymentMethod}
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Order Number</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                {orderDetails.orderNumber}
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4 border-b pb-4'>
          <div className='flex items-center gap-2'>
            <h4 className='text-gray-600'>Total</h4>
            <div className='flex flex-1 justify-end'>
              <p className='items-end text-gray-600'>
                ${orderDetails.totalAmount}
              </p>
            </div>
          </div>
        </div>

        <div className='mb-4'>
          <h5 className='mb-4 font-semibold text-gray-600'>Items Purchased</h5>
          <ScrollArea className='h-64'>
            <div className='space-y-4 p-1'>
              {orderDetails.items.map((item, index) => (
                <div
                  key={index}
                  className='flex items-center justify-between'
                >
                  <div className='flex items-center'>
                    <Image
                      src={`https://via.placeholder.com/60?text=Item+${index + 1}`}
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
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <p className='font-semibold'>
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className='border-t pt-4'>
          <Button
            className='bg-primary hover:bg-primary/90 mx-auto block text-white'
            onClick={() => onContinue && onContinue()}
          >
            Continue Shopping
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
