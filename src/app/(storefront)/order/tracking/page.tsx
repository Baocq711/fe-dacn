'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CalendarDays,
  Clock3,
  Copy,
  Loader2,
  PackageSearch,
  Search,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import ProgressBar from '@/components/order/ProgressBar';
import { getOrder } from '@/features/order/services/order.service';
import { getShipmentByOrderId } from '@/features/shipment/services/shipment.service';
import type { OrderDetail } from '@/features/order/types/order.types';
import type { Shipment } from '@/features/shipment/types/shipment.types';

const FAQS = [
  {
    question: 'Tôi có thể xem mã đơn ở đâu?',
    answer:
      'Bạn có thể xem mã đơn trong email xác nhận hoặc trong lịch sử đơn hàng của tài khoản.',
  },
  {
    question: 'Tôi đổi địa chỉ giao hàng như thế nào?',
    answer:
      'Nếu đơn chưa được giao cho đơn vị vận chuyển, hãy liên hệ hỗ trợ và cung cấp mã đơn để được cập nhật.',
  },
  {
    question: 'Nếu đơn bị giao chậm thì sao?',
    answer:
      'Hãy kiểm tra trạng thái mới nhất. Nếu quá 48 giờ không có cập nhật, vui lòng liên hệ hỗ trợ.',
  },
];

const STATUS_BADGE: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đang đóng gói',
  handed_to_carrier: 'Đã bàn giao vận chuyển',
  delivering: 'Đang giao',
  completed: 'Đã giao',
  cancelled: 'Đã hủy',
  returned: 'Đã trả hàng',
  refunded: 'Đã hoàn tiền',
};

const STATUS_TO_STEP: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  packing: 1,
  handed_to_carrier: 2,
  delivering: 3,
  completed: 4,
  cancelled: 0,
  returned: 3,
  refunded: 4,
};

const formatDate = (date?: string | null) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('vi-VN');
};

const formatDateTime = (date?: string | null) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('vi-VN');
};

const getOrderId = (orderDetail: OrderDetail | null) =>
  orderDetail?.order?.orderId ?? '';

const OrderTrackingContent = () => {
  const searchParams = useSearchParams();

  const [activeOrderId, setActiveOrderId] = useState('');
  const [pendingLookup, setPendingLookup] = useState('');
  const [recaptchaVisible, setRecaptchaVisible] = useState(false);
  const [recaptchaChecked, setRecaptchaChecked] = useState(false);
  const [recentLookups, setRecentLookups] = useState<string[]>([]);
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [query, setQuery] = useState(() => searchParams.get('code') ?? '');

  const lookupOrder = async (orderId: string) => {
    setLoading(true);
    setNotFound(false);

    try {
      const [orderData, shipmentData] = await Promise.all([
        getOrder(orderId),
        getShipmentByOrderId(orderId),
      ]);

      setActiveOrderId(orderId);
      setOrderDetail(orderData);
      setShipment(shipmentData);
      setNotFound(!orderData);

      setRecentLookups((prev) => {
        const next = [orderId, ...prev.filter((item) => item !== orderId)];
        return next.slice(0, 5);
      });
    } catch {
      toast.error('Không thể tra cứu đơn hàng. Vui lòng thử lại.');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const code = searchParams.get('code');
    if (code) {
      void lookupOrder(code);
    }
    // chỉ chạy 1 lần khi mount để tra cứu mã từ URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const order = orderDetail?.order ?? null;
  const currentOrderId = getOrderId(orderDetail) || activeOrderId;

  const progressSteps = useMemo(
    () => [
      {
        key: 'ordered',
        title: 'Đã đặt',
        date: formatDateTime(order?.createdAt),
      },
      {
        key: 'processed',
        title: 'Xác nhận',
      },
      {
        key: 'shipped',
        title: 'Đã bàn giao',
        date: formatDateTime(shipment?.shippedAt),
      },
      {
        key: 'out_for_delivery',
        title: 'Đang giao',
        date: formatDateTime(undefined),
      },
      {
        key: 'delivered',
        title: 'Hoàn thành',
        date: formatDateTime(shipment?.deliveredAt),
      },
    ],
    [order?.createdAt, shipment?.deliveredAt, shipment?.shippedAt],
  );

  const currentStep = order ? (STATUS_TO_STEP[order.status] ?? 0) : 0;

  const handleLookup = () => {
    const value = query.trim();
    if (!value) {
      toast.error('Vui lòng nhập mã đơn hàng.');
      return;
    }

    if (!recaptchaVisible) {
      setPendingLookup(value);
      setRecaptchaChecked(false);
      setRecaptchaVisible(true);
      return;
    }

    if (!recaptchaChecked) {
      toast.error('Vui lòng xác nhận reCAPTCHA trước.');
      return;
    }

    const lookupValue = pendingLookup || value;
    setRecaptchaVisible(false);
    setRecaptchaChecked(false);
    void lookupOrder(lookupValue);
  };

  const handleCopyTracking = async () => {
    const tracking = shipment?.trackingNumber;
    if (!tracking) {
      toast.error('Chưa có mã vận đơn.');
      return;
    }

    await navigator.clipboard.writeText(tracking);
    toast.success('Đã sao chép mã vận đơn.');
  };

  return (
    <div className='mx-auto w-full max-w-7xl px-4 py-8'>
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
        <section className='space-y-6'>
          <div className='rounded-xl border bg-white p-5'>
            <h2 className='text-xl font-semibold text-gray-900'>
              Tra cứu đơn hàng
            </h2>
            <div className='mt-4'>
              <label
                htmlFor='order-number'
                className='mb-2 block text-sm font-medium text-gray-700'
              >
                Mã đơn hàng
              </label>
              <Input
                id='order-number'
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder='Nhập mã đơn hàng'
                className='h-10'
              />
            </div>

            <Button
              className='mt-4 h-10 w-full bg-[#ff786cff] text-white hover:bg-[#ff786c]/90'
              onClick={handleLookup}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Search className='mr-2 h-4 w-4' />
              )}
              Tra cứu
            </Button>

            <p className='mt-3 text-sm text-gray-500'>
              Bạn có thể tìm mã đơn trong email xác nhận hoặc trang đơn hàng của
              tài khoản.
            </p>

            {recaptchaVisible && (
              <div className='mt-3 flex h-19.5 w-60.5 items-center justify-between rounded border bg-white px-4 py-3 shadow-sm'>
                <div className='flex items-center gap-3'>
                  <Checkbox
                    id='recaptcha-inline-check'
                    checked={recaptchaChecked}
                    onCheckedChange={(checked) => {
                      setRecaptchaChecked(Boolean(checked));
                    }}
                  />
                  <label
                    htmlFor='recaptcha-inline-check'
                    className='cursor-pointer text-sm text-gray-700'
                  >
                    Tôi không phải robot
                  </label>
                </div>
                <div className='text-right'>
                  <p className='text-xs font-semibold text-gray-700'>
                    reCAPTCHA
                  </p>
                  <p className='text-[10px] text-gray-500'>Privacy - Terms</p>
                </div>
              </div>
            )}

            {recentLookups.length > 0 && (
              <div className='mt-4'>
                <p className='mb-2 text-sm font-semibold text-gray-700'>
                  Tra cứu gần đây
                </p>
                <div className='flex flex-wrap gap-2'>
                  {recentLookups.map((lookup) => (
                    <button
                      key={lookup}
                      type='button'
                      className='rounded-full border px-3 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100'
                      onClick={() => {
                        setQuery(lookup);
                        void lookupOrder(lookup);
                      }}
                    >
                      {lookup}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className='rounded-xl border bg-white p-5'>
            {loading ? (
              <div className='flex min-h-70 items-center justify-center'>
                <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
              </div>
            ) : !order || notFound ? (
              <div className='flex min-h-70 flex-col items-center justify-center text-center'>
                <PackageSearch className='mb-3 h-10 w-10 text-gray-400' />
                <p className='text-lg font-medium text-gray-900'>
                  Chưa có dữ liệu đơn hàng
                </p>
                <p className='mt-1 text-sm text-gray-500'>
                  Nhập mã đơn để tra cứu trạng thái giao hàng.
                </p>
              </div>
            ) : (
              <>
                <div className='flex flex-col gap-3 border-b pb-4 md:flex-row md:items-center md:justify-between'>
                  <h3 className='text-lg font-semibold text-gray-900'>
                    Đơn hàng #{currentOrderId.slice(0, 8)}
                  </h3>
                  <span className='w-fit rounded-full bg-[#ff786cff] px-2 py-1 text-xs font-medium text-white'>
                    {STATUS_BADGE[order.status] ?? order.status}
                  </span>
                </div>

                <div className='mt-4'>
                  <ProgressBar
                    steps={progressSteps}
                    current={currentStep}
                  />
                </div>

                <div className='mt-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
                  <div>
                    <h4 className='text-lg font-semibold text-gray-900'>
                      Dự kiến giao
                    </h4>
                    <div className='mt-2 space-y-2 text-sm text-gray-700'>
                      <p className='flex items-center gap-2'>
                        <CalendarDays className='h-4 w-4 text-[#ff786cff]' />
                        {formatDate(undefined)}
                      </p>
                      <p className='flex items-center gap-2'>
                        <Clock3 className='h-4 w-4 text-[#ff786cff]' />
                        Thời gian có thể thay đổi theo đơn vị vận chuyển
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className='text-lg font-semibold text-gray-900'>
                      Vận chuyển
                    </h4>
                    <div className='mt-2 space-y-2 text-sm text-gray-700'>
                      <p className='flex items-center gap-2'>
                        <Truck className='h-4 w-4 text-[#ff786cff]' />
                        Mã vận đơn: {shipment?.trackingNumber ?? 'N/A'}
                        <button
                          type='button'
                          className='inline-flex items-center rounded border px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50'
                          onClick={handleCopyTracking}
                        >
                          <Copy className='mr-1 h-3 w-3' />
                          Sao chép
                        </button>
                      </p>
                      <p>Đơn vị vận chuyển: {shipment?.carrier ?? 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <aside className='h-fit rounded-xl border bg-white p-5'>
          <h3 className='text-lg font-semibold text-gray-900'>
            Câu hỏi thường gặp
          </h3>
          <div className='mt-4 divide-y'>
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className='group py-3'
              >
                <summary className='cursor-pointer list-none text-sm font-medium text-gray-800'>
                  {faq.question}
                </summary>
                <p className='mt-2 text-sm text-gray-600'>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className='mt-6 border-t pt-5'>
            <h4 className='text-md font-semibold text-gray-900'>
              Cần hỗ trợ thêm?
            </h4>
            <p className='mt-2 text-sm text-gray-600'>
              Đội hỗ trợ luôn sẵn sàng giúp bạn.
            </p>
            <Button className='mt-3 h-10 w-full bg-[#ff786cff] text-white hover:bg-[#ff786c]/90'>
              Liên hệ hỗ trợ
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

const OrderTrackingPage = () => (
  <Suspense
    fallback={
      <div className='flex min-h-[60vh] items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    }
  >
    <OrderTrackingContent />
  </Suspense>
);

export default OrderTrackingPage;
