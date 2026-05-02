import ProgressBar from '@/components/order/ProgressBar';
import { CalendarCheck2, CalendarRange, Package, Truck } from 'lucide-react';

import orderList from '@/lib/mockData/mockOrder';

const OrderTimeline = () => {
  return (
    <div>
      {orderList[0].orderTimeline && (
        <ProgressBar timeline={orderList[0].orderTimeline} />
      )}
      <div className='mt-8'>
        {orderList[0].shipment && (
          <div className='rounded-lg bg-gray-50 p-4'>
            <h3 className='mb-2 text-lg font-semibold'>Tracking & Support</h3>
            <p className='mb-2 flex items-center gap-2'>
              <Package className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>Carrier:</span>

              {orderList[0].shipment.carrier}
            </p>
            <p className='mb-2 flex items-center gap-2'>
              <Truck className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>
                Tracking Number:
              </span>
              {orderList[0].shipment.trackingNumber}
            </p>
            <h3 className='mt-4 mb-2 text-lg font-semibold'>
              Estimated Delivery
            </h3>
            <p className='mb-2 flex items-center gap-2'>
              <CalendarRange className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>
                Estimated Delivery:
              </span>
              {new Date(
                orderList[0].shipment.estimatedDelivery,
              ).toLocaleDateString()}
            </p>
            <p className='mb-2 flex items-center gap-2'>
              <CalendarCheck2 className='h-4 w-4 text-[#ff786cff]' />
              <span className='font-semibold text-gray-800'>
                Date Delivered:
              </span>
              {orderList[0].shipment.dateDelivered
                ? new Date(
                    orderList[0].shipment.dateDelivered,
                  ).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTimeline;
