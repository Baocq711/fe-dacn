'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CircleCheckBig,
  CircleX,
  Clock3,
  Loader2,
  TriangleAlert,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getOrder } from '@/features/order/services/order.service';
import {
  createPaymentUrl,
  getPaymentByOrderId,
} from '@/features/payment/services/payment.service';
import type { OrderDetail } from '@/features/order/types/order.types';
import type { Payment } from '@/features/payment/types/payment.types';
import type { PaymentMethod } from '@/features/common/types/enums';

const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản ngân hàng',
  credit_card: 'Thẻ tín dụng / Ghi nợ',
  e_wallet: 'Ví điện tử',
  vnpay: 'VNPay',
};

type VnpStatus = 'success' | 'failed' | 'none';

function getVnpStatus(code: string | null): VnpStatus {
  if (!code) return 'none';
  return code === '00' ? 'success' : 'failed';
}

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const params = useParams<{ orderId: string }>();
  const searchParams = useSearchParams();
  const orderId = params?.orderId ?? '';
  const vnpStatus = getVnpStatus(searchParams.get('vnp_ResponseCode'));

  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryingPayment, setRetryingPayment] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    setLoading(true);

    Promise.all([getOrder(orderId), getPaymentByOrderId(orderId)])
      .then(([order, pay]) => {
        if (cancelled) return;
        setOrderDetail(order);
        setPayment(pay);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (loading) {
    return (
      <main className='container mx-auto flex items-center justify-center px-4 py-20'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </main>
    );
  }

  if (!orderDetail?.order) {
    return (
      <main className='container mx-auto px-4 py-20 text-center'>
        <p className='text-gray-600'>Không tìm thấy đơn hàng.</p>
        <Button
          className='mt-4'
          onClick={() => router.push('/products')}
        >
          Tiếp tục mua sắm
        </Button>
      </main>
    );
  }

  const { order, orderItems } = orderDetail;
  const paymentMethod = order.paymentMethod;
  const paymentMethodLabel = paymentMethod
    ? PAYMENT_METHOD_LABEL[paymentMethod] ?? paymentMethod
    : '—';
  const customerName = order.shipmentAddress?.name ?? '—';
  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('vi-VN')
    : '—';
  const totalAmount = order.finalAmount ?? 0;
  const paymentStatus = payment?.status ?? order.paymentStatus ?? 'pending';
  const isVnpay = paymentMethod === 'vnpay';
  const showRetry =
    isVnpay && paymentStatus !== 'paid' && paymentStatus !== 'refunded';

  const handleRetryPayment = async () => {
    if (!orderId) return;
    setRetryingPayment(true);
    try {
      const successUrl = `${window.location.origin}/checkout/success/${orderId}`;
      const paymentUrl = await createPaymentUrl(orderId, {
        locale: 'vn',
        returnUrl: successUrl,
      });
      if (paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.error('Không lấy được link thanh toán VNPay.');
      }
    } catch {
      toast.error('Không thể tạo lại link thanh toán.');
    } finally {
      setRetryingPayment(false);
    }
  };

  const headerNode = (() => {
    if (vnpStatus === 'failed' || (isVnpay && paymentStatus === 'failed')) {
      return (
        <>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100'>
            <CircleX className='h-8 w-8 text-red-600' />
          </div>
          <h3 className='text-center text-2xl font-bold text-red-600'>
            Thanh toán chưa hoàn tất
          </h3>
          <p className='text-center text-sm text-gray-600'>
            Đơn hàng đã được tạo nhưng thanh toán VNPay chưa thành công. Bạn có
            thể thử lại bên dưới hoặc thanh toán sau trong trang chi tiết đơn.
          </p>
        </>
      );
    }
    if (isVnpay && paymentStatus === 'pending' && vnpStatus !== 'success') {
      return (
        <>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100'>
            <Clock3 className='h-8 w-8 text-yellow-600' />
          </div>
          <h3 className='text-center text-2xl font-bold text-yellow-700'>
            Đang chờ thanh toán
          </h3>
          <p className='text-center text-sm text-gray-600'>
            Hệ thống đang ghi nhận giao dịch. Nếu bạn đã thanh toán xong, hãy
            đợi vài giây và làm mới trang.
          </p>
        </>
      );
    }
    return (
      <>
        <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
          <CircleCheckBig className='h-8 w-8 text-green-600' />
        </div>
        <h3 className='text-center text-2xl font-bold text-green-600'>
          Đặt hàng thành công!
        </h3>
        <p className='text-center text-sm text-gray-600'>
          Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đang được xử lý.
        </p>
      </>
    );
  })();

  return (
    <main className='container mx-auto px-4 py-8'>
      <Card className='mx-auto w-full max-w-2xl border-0 shadow'>
        <CardHeader className='flex flex-col items-center gap-3 pb-2'>
          {headerNode}
        </CardHeader>
        <CardContent className='p-6 pt-2'>
          <InfoRow
            label='Ngày đặt'
            value={orderDate}
          />
          <InfoRow
            label='Khách hàng'
            value={customerName}
          />
          <InfoRow
            label='Thanh toán'
            value={paymentMethodLabel}
            divider
          />
          <InfoRow
            label='Mã đơn'
            value={orderId}
          />
          <InfoRow
            label='Tổng tiền'
            value={`${totalAmount.toLocaleString('vi-VN')}đ`}
            divider
          />

          <div className='mb-4'>
            <h5 className='mb-4 font-semibold text-gray-600'>
              Sản phẩm đã mua
            </h5>
            <ScrollArea className='h-64'>
              <div className='space-y-4 p-1'>
                {orderItems.map((item) => {
                  const image = item.images?.[0] ?? '';
                  const price = item.finalPrice ?? 0;
                  return (
                    <div
                      key={item.orderItemId}
                      className='flex items-center justify-between'
                    >
                      <div className='flex items-center'>
                        {image ? (
                          <Image
                            src={image}
                            alt={item.productName ?? 'Sản phẩm'}
                            width={64}
                            height={64}
                            className='h-16 w-16 rounded object-cover'
                            unoptimized
                          />
                        ) : (
                          <div className='flex h-16 w-16 items-center justify-center rounded bg-gray-100'>
                            <TriangleAlert className='h-6 w-6 text-gray-400' />
                          </div>
                        )}
                      </div>
                      <div className='mx-4 flex-1'>
                        <p className='font-medium'>
                          {item.productName ?? 'Sản phẩm'}
                        </p>
                        <p className='text-sm text-gray-600'>
                          Số lượng: {item.quantity}
                        </p>
                      </div>
                      <p className='font-semibold'>
                        {(price * item.quantity).toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          <div className='flex flex-col gap-3 border-t pt-4 sm:flex-row sm:justify-center'>
            {showRetry && (
              <Button
                className='bg-primary hover:bg-primary/90 text-white'
                onClick={handleRetryPayment}
                disabled={retryingPayment}
              >
                {retryingPayment ? 'Đang tạo link...' : 'Thanh toán bằng VNPay'}
              </Button>
            )}
            <Link href={`/account/orders/${orderId}`}>
              <Button
                variant={showRetry ? 'outline' : 'default'}
                className='w-full sm:w-auto'
              >
                Xem đơn hàng
              </Button>
            </Link>
            <Link href='/products'>
              <Button
                variant='outline'
                className='w-full sm:w-auto'
              >
                Tiếp tục mua sắm
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

function InfoRow({
  label,
  value,
  divider = false,
}: {
  label: string;
  value: string;
  divider?: boolean;
}) {
  return (
    <div className={`mb-4 ${divider ? 'border-b pb-4' : ''}`}>
      <div className='flex items-center gap-2'>
        <h4 className='text-gray-600'>{label}</h4>
        <div className='flex flex-1 justify-end'>
          <p className='items-end text-gray-600'>{value}</p>
        </div>
      </div>
    </div>
  );
}
