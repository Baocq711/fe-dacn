'use client';

import { use, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import ProgressBar from '@/components/order/ProgressBar';
import { cancelOrder, getOrder } from '@/features/order/services/order.service';
import { getPaymentByOrderId } from '@/features/payment/services/payment.service';
import { getShipmentByOrderId } from '@/features/shipment/services/shipment.service';
import type { OrderDetail } from '@/features/order/types/order.types';
import type { Payment } from '@/features/payment/types/payment.types';
import type { Shipment } from '@/features/shipment/types/shipment.types';

const ORDER_STEPS = [
  { key: 'ordered', title: 'Đã đặt' },
  { key: 'processed', title: 'Xác nhận' },
  { key: 'shipped', title: 'Đang giao' },
  { key: 'delivered', title: 'Hoàn thành' },
];

const STATUS_TO_STEP: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  packing: 1,
  handed_to_carrier: 2,
  delivering: 2,
  completed: 3,
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packing: 'bg-indigo-100 text-indigo-800',
  handed_to_carrier: 'bg-purple-100 text-purple-800',
  delivering: 'bg-cyan-100 text-cyan-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-orange-100 text-orange-800',
  refunded: 'bg-gray-100 text-gray-800',
};

const formatMoney = (value?: number) => (value ?? 0).toLocaleString('vi-VN');

const OrderDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadOrder = async () => {
      setLoading(true);
      try {
        const [orderResult, paymentResult, shipmentResult] =
          await Promise.allSettled([
            getOrder(id),
            getPaymentByOrderId(id),
            getShipmentByOrderId(id),
          ]);

        if (!mounted) return;

        if (orderResult.status === 'fulfilled') {
          setOrderDetail(orderResult.value);
        } else {
          toast.error('Không thể tải thông tin đơn hàng.');
        }

        if (paymentResult.status === 'fulfilled') {
          setPayment(paymentResult.value);
        }

        if (shipmentResult.status === 'fulfilled') {
          setShipment(shipmentResult.value);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadOrder();

    return () => {
      mounted = false;
    };
  }, [id]);

  const order = orderDetail?.order ?? null;
  const items = useMemo(
    () => orderDetail?.orderItems ?? [],
    [orderDetail?.orderItems],
  );
  const shipmentAddress = order?.shipmentAddress;

  const handleCancelOrder = async () => {
    if (!order?.orderId) return;
    setCancelling(true);
    try {
      await cancelOrder(order.orderId, 'Khách hàng hủy đơn');
      const refreshed = await getOrder(order.orderId);
      setOrderDetail(refreshed);
      toast.success('Đã hủy đơn hàng.');
    } catch {
      toast.error('Hủy đơn không thành công. Vui lòng thử lại.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className='flex min-h-[50vh] items-center justify-center'>
        <Loader2 className='text-primary h-8 w-8 animate-spin' />
      </div>
    );
  }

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
    <div className='ml-4 space-y-6 bg-white p-4'>
      <div className='flex items-center justify-between'>
        <Button
          variant='ghost'
          className='flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700'
          onClick={() => router.push('/account/orders')}
        >
          <ArrowLeft className='h-4 w-4' />
          Quay lại
        </Button>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-800'}`}
        >
          {order.status}
        </span>
      </div>

      {order.status !== 'cancelled' &&
        order.status !== 'returned' &&
        order.status !== 'refunded' && (
          <ProgressBar
            steps={ORDER_STEPS}
            current={STATUS_TO_STEP[order.status] ?? 0}
          />
        )}

      <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Thông tin đơn hàng</h2>
        <div className='grid grid-cols-2 gap-3 text-sm'>
          <div>
            <span className='text-gray-500'>Mã đơn:</span>
            <p className='font-mono text-gray-700'>{order.orderId}</p>
          </div>
          <div>
            <span className='text-gray-500'>Ngày đặt:</span>
            <p>
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString('vi-VN')
                : 'N/A'}
            </p>
          </div>
          <div>
            <span className='text-gray-500'>Phương thức thanh toán:</span>
            <p>{order.paymentMethod ?? payment?.paymentMethod ?? 'N/A'}</p>
          </div>
          <div>
            <span className='text-gray-500'>Ghi chú:</span>
            <p>{order.note || 'Không có'}</p>
          </div>
        </div>
      </div>

      {shipmentAddress && (
        <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
          <h2 className='mb-3 text-lg font-semibold'>Địa chỉ giao hàng</h2>
          <div className='text-sm text-gray-700'>
            <p className='font-medium'>{shipmentAddress.name}</p>
            <p>{shipmentAddress.phone}</p>
            <p>{shipmentAddress.detail}</p>
            <p>
              {shipmentAddress.wardCode}, {shipmentAddress.districtCode},{' '}
              {shipmentAddress.provinceCode}
            </p>
          </div>
        </div>
      )}

      {shipment && (
        <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
          <h2 className='mb-3 text-lg font-semibold'>Thông tin vận chuyển</h2>
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500'>Đơn vị vận chuyển:</span>
              <p>{shipment.carrier ?? 'N/A'}</p>
            </div>
            <div>
              <span className='text-gray-500'>Mã vận đơn:</span>
              <p className='font-mono'>{shipment.trackingNumber ?? 'N/A'}</p>
            </div>
            <div>
              <span className='text-gray-500'>Trạng thái:</span>
              <p>{shipment.status}</p>
            </div>
          </div>
        </div>
      )}

      <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Sản phẩm</h2>
        <div className='space-y-3'>
          {items.map((item) => (
            <div
              key={item.orderItemId ?? `${item.productId}-${item.variantId}`}
              className='flex items-center gap-4 p-3'
            >
              <Image
                src={item.images?.[0] || '/placeholder-product.png'}
                alt={item.productName ?? 'Sản phẩm'}
                width={64}
                height={64}
                className='h-16 w-16 rounded-md object-cover'
                unoptimized
              />
              <div className='flex-1'>
                <p className='font-medium'>{item.productName ?? 'Sản phẩm'}</p>
                <p className='text-sm text-gray-500'>
                  SKU: {item.sku ?? 'N/A'}
                </p>
                <p className='text-sm text-gray-500'>SL: {item.quantity}</p>
              </div>
              <div className='text-right'>
                <p className='font-semibold'>{formatMoney(item.finalPrice)}₫</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
        <h2 className='mb-3 text-lg font-semibold'>Tóm tắt</h2>
        <div className='space-y-2 text-sm'>
          <div className='flex justify-between'>
            <span className='text-gray-500'>Tổng sản phẩm:</span>
            <span>{formatMoney(order.totalProductsPrice)}₫</span>
          </div>
          <div className='flex justify-between'>
            <span className='text-gray-500'>Phí vận chuyển:</span>
            <span>{formatMoney(order.shipmentFee)}₫</span>
          </div>
          {(order.voucherDiscount ?? 0) > 0 && (
            <div className='flex justify-between'>
              <span className='text-gray-500'>Giảm voucher:</span>
              <span className='text-green-600'>
                -{formatMoney(order.voucherDiscount)}₫
              </span>
            </div>
          )}
          {(order.pointDiscount ?? 0) > 0 && (
            <div className='flex justify-between'>
              <span className='text-gray-500'>Giảm điểm:</span>
              <span className='text-green-600'>
                -{formatMoney(order.pointDiscount)}₫
              </span>
            </div>
          )}
          <div className='flex justify-between border-t pt-2 font-semibold'>
            <span>Tổng thanh toán:</span>
            <span className='text-lg text-red-500'>
              {formatMoney(order.finalAmount)}₫
            </span>
          </div>
        </div>
      </div>

      {payment && (
        <div className='rounded-lg border-l-4 border-[#ff786cff] p-4 shadow'>
          <h2 className='mb-3 text-lg font-semibold'>Thanh toán</h2>
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500'>Phương thức:</span>
              <p>{payment.paymentMethod}</p>
            </div>
            <div>
              <span className='text-gray-500'>Trạng thái:</span>
              <p>{payment.status}</p>
            </div>
            <div>
              <span className='text-gray-500'>Số tiền:</span>
              <p>{formatMoney(payment.amount)}₫</p>
            </div>
            {payment.paidAt && (
              <div>
                <span className='text-gray-500'>Thời gian thanh toán:</span>
                <p>{new Date(payment.paidAt).toLocaleString('vi-VN')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {order.status === 'pending' && (
        <div className='flex justify-end'>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant='outline'
                className='text-red-600 hover:text-red-700'
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size='sm'>
              <AlertDialogHeader>
                <AlertDialogTitle>Xác nhận hủy đơn hàng?</AlertDialogTitle>
                <AlertDialogDescription>
                  Bạn có chắc chắn muốn hủy đơn này không? Hành động này không
                  thể hoàn tác.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={cancelling}>
                  Đóng
                </AlertDialogCancel>
                <AlertDialogAction
                  className='bg-red-600 text-white hover:bg-red-700'
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
