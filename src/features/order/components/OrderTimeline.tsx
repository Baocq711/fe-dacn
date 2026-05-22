import ProgressBar from '@/components/order/ProgressBar';
import { CalendarCheck2, Package, Send, Truck } from 'lucide-react';

import type { Shipment } from '@/features/order/types/order.types';

interface TimelineEntry {
  status: string;
  timestamp?: string;
}

interface OrderTimelineProps {
  timeline?: TimelineEntry[];
  shipment?: Shipment | null;
}

const OrderTimeline = ({ timeline, shipment }: OrderTimelineProps) => {
  return (
    <div>
      {timeline && timeline.length > 0 && <ProgressBar timeline={timeline} />}
      <div className='mt-8'>
        {shipment && (
          <div className='rounded-lg bg-gray-50 p-4'>
            <h3 className='mb-2 text-lg font-semibold'>Tracking & Support</h3>
            <p className='mb-2 flex items-center gap-2'>
              <Package className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>Carrier:</span>
              {shipment.carrier ?? '—'}
            </p>
            <p className='mb-2 flex items-center gap-2'>
              <Truck className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>
                Tracking Number:
              </span>
              {shipment.trackingNumber ?? '—'}
            </p>
            <p className='mb-2 flex items-center gap-2'>
              <Send className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>Ngày gửi:</span>
              {shipment.shippedAt
                ? new Date(shipment.shippedAt).toLocaleDateString()
                : 'N/A'}
            </p>
            <p className='mb-2 flex items-center gap-2'>
              <CalendarCheck2 className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>Ngày giao:</span>
              {shipment.deliveredAt
                ? new Date(shipment.deliveredAt).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTimeline;
