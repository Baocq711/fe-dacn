'use client';

import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProgressBar from '@/components/order/ProgressBar';

const ORDER_STEPS = [
  { key: 'ordered', title: 'Đã đặt' },
  { key: 'processed', title: 'Xác nhận' },
  { key: 'shipped', title: 'Đang giao' },
  { key: 'delivered', title: 'Hoàn thành' },
];

const STATUS_TO_STEP: Record<string, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PACKING: 1,
  HANDED_TO_CARRIER: 2,
  SHIPPING: 2,
  COMPLETED: 3,
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PACKING: 'bg-indigo-100 text-indigo-800',
  HANDED_TO_CARRIER: 'bg-purple-100 text-purple-800',
  SHIPPING: 'bg-cyan-100 text-cyan-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  RETURNED: 'bg-orange-100 text-orange-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
};

const mockOrder = {
  id: 'ORD-001',
  status: 'SHIPPING',
  created_at: '2024-06-01T10:00:00Z',
  payment_method: 'COD',
  note: '',
  shipping_address: {
    name: 'Nguyễn Văn A',
    phone: '0901234567',
    detail: '123 Đường ABC, Quận 1, TP.HCM',
  },
  total_products_price: 1350000,
  shipping_fee: 30000,
  voucher_discount: 0,
  point_discount: 0,
  final_amount: 1380000,
};

const mockItems = [
  {
    id: '1',
    product_name: 'Áo thun nam basic',
    sku: 'SKU-001',
    quantity: 2,
    images: ['/placeholder-product.png'],
    original_price: 350000,
    applied_discount: 0,
    final_price: 350000,
  },
  {
    id: '2',
    product_name: 'Quần jeans slim fit',
    sku: 'SKU-002',
    quantity: 1,
    images: ['/placeholder-product.png'],
    original_price: 650000,
    applied_discount: 0,
    final_price: 650000,
  },
];

const mockPayment = {
  method: 'COD',
  status: 'PENDING',
  amount: 1380000,
  paid_at: null as string | null,
};

const mockShipping = {
  carrier: 'GHN',
  tracking_number: 'GHN123456789',
  status: 'Đang vận chuyển',
};

const OrderDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const _params = use(params);
  const router = useRouter();

  const order = mockOrder;
  const items = mockItems;
  const payment = mockPayment;
  const shipping = mockShipping;

  if (!order) {
    return (
      <div className='py-20 text-center'>
        <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
        <p className='text-gray-500'>Không tìm thấy đơn hàng.</p>
        <Link href='/account/orders'>
          <Button
            variant='outline'
            className='mt-4'
          >
            Quay lại đơn hàng
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Back button + header */}
      <div className='flex items-center justify-between'>
        <button
          className='flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700'
          onClick={() => router.push('/account/orders')}
        >
          <ArrowLeft className='h-4 w-4' />
          Quay lại
        </button>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-800'}`}
        >
          {order.status}
        </span>
      </div>

      {/* Progress bar for non-cancelled orders */}
      {order.status !== 'CANCELLED' &&
        order.status !== 'RETURNED' &&
        order.status !== 'REFUNDED' && (
          <ProgressBar
            steps={ORDER_STEPS}
            current={STATUS_TO_STEP[order.status] ?? 0}
          />
        )}

      {/* Order info */}
      <div className='rounded-lg bg-white p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Thông tin đơn hàng</h2>
        <div className='grid grid-cols-2 gap-3 text-sm'>
          <div>
            <span className='text-gray-500'>Mã đơn:</span>
            <p className='font-mono text-gray-700'>{order.id}</p>
          </div>
          <div>
            <span className='text-gray-500'>Ngày đặt:</span>
            <p>
              {new Date(order.created_at).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <div>
            <span className='text-gray-500'>Phương thức thanh toán:</span>
            <p>{order.payment_method}</p>
          </div>
          <div>
            <span className='text-gray-500'>Ghi chú:</span>
            <p>{order.note || 'Không có'}</p>
          </div>
        </div>
      </div>

      {/* Shipping address */}
      <div className='rounded-lg bg-white p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Địa chỉ giao hàng</h2>
        <div className='text-sm text-gray-700'>
          <p className='font-medium'>{order.shipping_address.name}</p>
          <p>{order.shipping_address.phone}</p>
          <p>{order.shipping_address.detail}</p>
        </div>
      </div>

      {/* Shipping info */}
      {shipping && (
        <div className='rounded-lg bg-white p-4 shadow'>
          <h2 className='mb-3 text-lg font-semibold'>Thông tin vận chuyển</h2>
          <div className='grid grid-cols-2 gap-3 text-sm'>
            {shipping.carrier && (
              <div>
                <span className='text-gray-500'>Đơn vị vận chuyển:</span>
                <p>{shipping.carrier}</p>
              </div>
            )}
            {shipping.tracking_number && (
              <div>
                <span className='text-gray-500'>Mã vận đơn:</span>
                <p className='font-mono'>{shipping.tracking_number}</p>
              </div>
            )}
            <div>
              <span className='text-gray-500'>Trạng thái:</span>
              <p>{shipping.status}</p>
            </div>
          </div>
        </div>
      )}

      {/* Items */}
      <div className='rounded-lg bg-white p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Sản phẩm</h2>
        <div className='space-y-3'>
          {items.map((item: any) => (
            <div
              key={item.id}
              className='flex items-center gap-4 rounded-lg border p-3'
            >
              <Image
                src={item.images?.[0] || '/placeholder-product.png'}
                alt={item.product_name}
                width={64}
                height={64}
                className='h-16 w-16 rounded-md object-cover'
                unoptimized
              />
              <div className='flex-1'>
                <p className='font-medium'>{item.product_name}</p>
                <p className='text-sm text-gray-500'>SKU: {item.sku}</p>
                <p className='text-sm text-gray-500'>SL: {item.quantity}</p>
              </div>
              <div className='text-right'>
                {item.applied_discount > 0 && (
                  <p className='text-xs text-gray-400 line-through'>
                    {item.original_price.toLocaleString('vi-VN')}₫
                  </p>
                )}
                <p className='font-semibold'>
                  {item.final_price.toLocaleString('vi-VN')}₫
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price summary */}
      <div className='rounded-lg bg-white p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Tóm tắt</h2>
        <div className='space-y-2 text-sm'>
          <div className='flex justify-between'>
            <span className='text-gray-500'>Tổng sản phẩm:</span>
            <span>{order.total_products_price.toLocaleString('vi-VN')}₫</span>
          </div>
          <div className='flex justify-between'>
            <span className='text-gray-500'>Phí vận chuyển:</span>
            <span>{order.shipping_fee.toLocaleString('vi-VN')}₫</span>
          </div>
          {order.voucher_discount > 0 && (
            <div className='flex justify-between'>
              <span className='text-gray-500'>Giảm voucher:</span>
              <span className='text-green-600'>
                -{order.voucher_discount.toLocaleString('vi-VN')}₫
              </span>
            </div>
          )}
          {order.point_discount > 0 && (
            <div className='flex justify-between'>
              <span className='text-gray-500'>Giảm điểm:</span>
              <span className='text-green-600'>
                -{order.point_discount.toLocaleString('vi-VN')}₫
              </span>
            </div>
          )}
          <div className='flex justify-between border-t pt-2 font-semibold'>
            <span>Tổng thanh toán:</span>
            <span className='text-lg text-red-500'>
              {order.final_amount.toLocaleString('vi-VN')}₫
            </span>
          </div>
        </div>
      </div>

      {/* Payment info */}
      {payment && (
        <div className='rounded-lg bg-white p-4 shadow'>
          <h2 className='mb-3 text-lg font-semibold'>Thanh toán</h2>
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500'>Phương thức:</span>
              <p>{payment.method}</p>
            </div>
            <div>
              <span className='text-gray-500'>Trạng thái:</span>
              <p>{payment.status}</p>
            </div>
            <div>
              <span className='text-gray-500'>Số tiền:</span>
              <p>{payment.amount.toLocaleString('vi-VN')}₫</p>
            </div>
            {payment.paid_at && (
              <div>
                <span className='text-gray-500'>Thời gian thanh toán:</span>
                <p>{new Date(payment.paid_at).toLocaleDateString('vi-VN')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      {order.status === 'PENDING' && (
        <div className='flex justify-end'>
          <Button
            variant='outline'
            className='text-red-600 hover:text-red-700'
            onClick={() => {
              alert('Đã hủy đơn hàng: ' + order.id);
              router.push('/account/orders');
            }}
          >
            Hủy đơn hàng
          </Button>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
