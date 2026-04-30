'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  Copy,
  PackageSearch,
  Search,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import ProgressBar from '@/components/order/ProgressBar';
import orderList from '@/lib/mockData/mockOrder';

const FAQS = [
  {
    question: 'Where can I find my order number?',
    answer:
      'You can find your order number in your confirmation email and in your account order history.',
  },
  {
    question: 'How do I change my shipping address?',
    answer:
      'If your order has not shipped yet, contact support and provide your order number to request an update.',
  },
  {
    question: 'What if my order is delayed?',
    answer:
      'Check the latest milestone in the tracking timeline. If there is no update after 48 hours, contact support.',
  },
];

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'Awaiting Confirmation',
  CONFIRMED: 'Processed',
  PACKING: 'Processed',
  HANDED_TO_CARRIER: 'Shipped',
  SHIPPING: 'Out for Delivery',
  COMPLETED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
  REFUNDED: 'Refunded',
};

const STATUS_TO_STEP: Record<string, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PACKING: 1,
  HANDED_TO_CARRIER: 2,
  SHIPPING: 3,
  COMPLETED: 4,
  CANCELLED: 0,
  RETURNED: 3,
  REFUNDED: 4,
};

const defaultOrderId = orderList[0]?.id ?? '';

const formatDate = (date?: string | null) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString();
};

const formatDateTime = (date?: string | null) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString();
};

const OrderTrackingPage = () => {
  const [query, setQuery] = useState(defaultOrderId);
  const [activeOrderId, setActiveOrderId] = useState(defaultOrderId);
  const [pendingLookup, setPendingLookup] = useState('');
  const [recaptchaVisible, setRecaptchaVisible] = useState(false);
  const [recaptchaChecked, setRecaptchaChecked] = useState(false);
  const [recentLookups, setRecentLookups] = useState<string[]>([
    defaultOrderId,
    'ORD-00000000',
    'INVALID-ORDER',
  ]);

  const order = useMemo(
    () =>
      orderList.find(
        (item) => item.id.toLowerCase() === activeOrderId.toLowerCase(),
      ) ?? null,
    [activeOrderId],
  );

  const progressSteps = useMemo(() => {
    if (!order) {
      return [
        { key: 'ordered', title: 'Ordered' },
        { key: 'processed', title: 'Processed' },
        { key: 'shipped', title: 'Shipped' },
        { key: 'out_for_delivery', title: 'Out for Delivery' },
        { key: 'delivered', title: 'Delivered' },
      ];
    }

    const timelineMap = new Map(
      (order.orderTimeline ?? []).map((entry) => [
        entry.status.toLowerCase(),
        entry.timestamp,
      ]),
    );

    return [
      {
        key: 'ordered',
        title: 'Ordered',
        date: formatDateTime(
          timelineMap.get('order placed') ?? order.orderDate,
        ),
      },
      {
        key: 'processed',
        title: 'Processed',
        date: formatDateTime(
          timelineMap.get('payment confirmed') ??
            timelineMap.get('confirmed') ??
            null,
        ),
      },
      {
        key: 'shipped',
        title: 'Shipped',
        date: formatDateTime(order.shipment?.dateShipped ?? null),
      },
      {
        key: 'out_for_delivery',
        title: 'Out for Delivery',
        date: formatDateTime(order.shipment?.estimatedDelivery ?? null),
      },
      {
        key: 'delivered',
        title: 'Delivered',
        date: formatDateTime(order.shipment?.dateDelivered ?? null),
      },
    ];
  }, [order]);

  const currentStep = order ? (STATUS_TO_STEP[order.status] ?? 0) : 0;

  const handleLookup = () => {
    const value = query.trim();
    if (!value) {
      toast.error('Please enter an order number.');
      return;
    }

    if (!recaptchaVisible) {
      setPendingLookup(value);
      setRecaptchaChecked(false);
      setRecaptchaVisible(true);
      return;
    }

    if (!recaptchaChecked) {
      toast.error('Please verify reCAPTCHA first.');
      return;
    }

    const lookupValue = pendingLookup || value;
    setActiveOrderId(lookupValue);
    setRecentLookups((prev) => {
      const next = [
        lookupValue,
        ...prev.filter((item) => item !== lookupValue),
      ];
      return next.slice(0, 5);
    });
    setRecaptchaVisible(false);
    setRecaptchaChecked(false);
  };

  const handleCopyTracking = async () => {
    const tracking = order?.shipment?.trackingNumber;
    if (!tracking) {
      toast.error('Tracking number is unavailable.');
      return;
    }

    await navigator.clipboard.writeText(tracking);
    toast.success('Tracking number copied.');
  };

  return (
    <div className='mx-auto w-full max-w-7xl px-4 py-8'>
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
        <section className='space-y-6'>
          <div className='rounded-xl border bg-white p-5'>
            <h2 className='text-xl font-semibold text-gray-900'>
              Find Your Order
            </h2>
            <div className='mt-4'>
              <label
                htmlFor='order-number'
                className='mb-2 block text-sm font-medium text-gray-700'
              >
                Order Number
              </label>
              <div className='flex gap-2'>
                <Input
                  id='order-number'
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder='Enter your order number'
                  className='h-10'
                />
              </div>
            </div>

            <Button
              className='mt-4 h-10 w-full bg-[#ff786cff] text-white hover:bg-[#ff786c]/90'
              onClick={handleLookup}
            >
              <Search className='mr-2 h-4 w-4' />
              Lookup
            </Button>

            <p className='mt-3 text-sm text-gray-500'>
              You can find your order number in your confirmation email or on
              your receipt.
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
                    I{"'"}m not a robot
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

            <div className='mt-4'>
              <p className='mb-2 text-sm font-semibold text-gray-700'>
                Recent Lookups
              </p>
              <div className='flex flex-wrap gap-2'>
                {recentLookups.map((lookup) => (
                  <button
                    key={lookup}
                    type='button'
                    className='rounded-full border px-3 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100'
                    onClick={() => {
                      setQuery(lookup);
                      setActiveOrderId(lookup);
                    }}
                  >
                    {lookup}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className='rounded-xl border bg-white p-5'>
            {!order ? (
              <div className='flex min-h-70 flex-col items-center justify-center text-center'>
                <PackageSearch className='mb-3 h-10 w-10 text-gray-400' />
                <p className='text-lg font-medium text-gray-900'>
                  Order not found
                </p>
                <p className='mt-1 text-sm text-gray-500'>
                  Please check your order number and try again.
                </p>
              </div>
            ) : (
              <>
                <div className='flex flex-col gap-3 border-b pb-4 md:flex-row md:items-center md:justify-between'>
                  <h3 className='text-lg font-semibold text-gray-900'>
                    Order #{order.id}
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
                      Estimated Delivery
                    </h4>
                    <div className='mt-2 space-y-2 text-sm text-gray-700'>
                      <p className='flex items-center gap-2'>
                        <CalendarDays className='h-4 w-4 text-[#ff786cff]' />
                        {formatDate(order.shipment?.estimatedDelivery)}
                      </p>
                      <p className='flex items-center gap-2'>
                        <Clock3 className='h-4 w-4 text-[#ff786cff]' />
                        Between 10:00 AM - 02:00 PM
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className='text-lg font-semibold text-gray-900'>
                      Tracking & Support
                    </h4>
                    <div className='mt-2 space-y-2 text-sm text-gray-700'>
                      <p className='flex items-center gap-2'>
                        <Truck className='h-4 w-4 text-[#ff786cff]' />
                        Tracking Number:{' '}
                        {order.shipment?.trackingNumber ?? 'N/A'}
                        <button
                          type='button'
                          className='inline-flex items-center rounded border px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50'
                          onClick={handleCopyTracking}
                        >
                          <Copy className='mr-1 h-3 w-3' />
                          Copy
                        </button>
                      </p>
                      <p>Carrier: {order.shipment?.carrier ?? 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <aside className='h-fit rounded-xl border bg-white p-5'>
          <h3 className='text-lg font-semibold text-gray-900'>
            Frequently Asked Questions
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
              Need More Help?
            </h4>
            <p className='mt-2 text-sm text-gray-600'>
              Our support team is ready to assist you.
            </p>
            <Button className='mt-3 h-10 w-full bg-[#ff786cff] text-white hover:bg-[#ff786c]/90'>
              Contact Support
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
