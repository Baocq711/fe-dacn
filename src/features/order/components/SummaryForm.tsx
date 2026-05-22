import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { useState } from 'react';
import type {
  Order,
  OrderItem,
  Payment,
} from '@/features/order/types/order.types';
import type { OrderStatus } from '@/features/common/types/enums';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  packing: 'bg-orange-100 text-orange-800',
  handed_to_carrier: 'bg-purple-100 text-purple-800',
  delivering: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-800',
  refunded: 'bg-blue-100 text-blue-800',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đang đóng gói',
  handed_to_carrier: 'Đã giao cho đơn vị vận chuyển',
  delivering: 'Đang giao hàng',
  completed: 'Hoàn thành',
  cancelled: 'Hủy đơn',
  returned: 'Trả hàng',
  refunded: 'Hoàn tiền',
};

const formatVnd = (amount?: number | null) =>
  amount != null ? `${amount.toLocaleString('vi-VN')}₫` : '—';

interface SummaryFormProps {
  order: Order;
  orderItems: OrderItem[];
  payment?: Payment | null;
  onStatusChange?: (status: OrderStatus) => void;
}

const SummaryForm = ({
  order,
  orderItems,
  payment,
  onStatusChange,
}: SummaryFormProps) => {
  const [showPayment, setShowPayment] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(order.status);

  const handleSelectChange = (value: string) => {
    const next = value as OrderStatus;
    setCurrentStatus(next);
    onStatusChange?.(next);
  };

  const statusClass =
    STATUS_COLORS[currentStatus] ?? 'bg-gray-100 text-gray-600';
  const address = order.shipmentAddress;

  return (
    <div className='p-6'>
      <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2'>
        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Order Date:</span>
          <span className='pr-2 text-right'>
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString()
              : '—'}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>
            Total Amount:
          </span>
          <span className='pr-2 text-right font-semibold text-[#ff786cff]'>
            {formatVnd(order.finalAmount)}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Status:</span>
          <Select
            value={currentStatus}
            onValueChange={handleSelectChange}
          >
            <SelectTrigger
              className={`ml-2 h-8 w-fit rounded-md border ${statusClass}`}
            >
              <SelectValue placeholder={STATUS_LABEL[currentStatus]} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABEL).map(([key, label]) => (
                <SelectItem
                  key={key}
                  value={key}
                >
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </p>

        <div>
          <p
            onClick={() => setShowPayment(!showPayment)}
            className='flex cursor-pointer items-end justify-between'
          >
            <span className='mr-2 font-semibold text-black'>Payment:</span>
            <span className='pr-2 text-right'>
              {payment
                ? `${payment.paymentMethod} - ${payment.status}`
                : '—'}
            </span>
          </p>

          {showPayment && payment && (
            <div className='mt-3 space-y-2 border-t pt-3 text-sm text-gray-600'>
              <p>
                <strong>Transaction No:</strong>{' '}
                {payment.transactionNo ?? '—'}
              </p>
              <p>
                <strong>Amount:</strong> {formatVnd(payment.amount)}
              </p>
              <p>
                <strong>Status:</strong> {payment.status}
              </p>
              <p>
                <strong>Paid At:</strong>{' '}
                {payment.paidAt
                  ? new Date(payment.paidAt).toLocaleString()
                  : '—'}
              </p>
            </div>
          )}
        </div>
      </div>

      <h3 className='mb-4 border-t pt-4 text-lg font-semibold'>
        Customer Information
      </h3>
      <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2'>
        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>
            Customer Name:
          </span>
          <span className='pr-2 text-right'>{address?.name ?? '—'}</span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Phone:</span>
          <span className='pr-2 text-right'>{address?.phone ?? '—'}</span>
        </p>

        <p className='flex items-end justify-between md:col-span-2'>
          <span className='text-black-600 mr-2 font-semibold'>Address:</span>
          <span className='pr-2 text-right'>{address?.detail ?? '—'}</span>
        </p>
      </div>

      <h3 className='mb-4 border-t pt-4 text-lg font-semibold'>Items List</h3>
      <div className='max-h-64 overflow-y-auto pr-2'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderItems.map((item) => {
              const image = item.images?.[0];
              return (
                <TableRow key={item.orderItemId}>
                  <TableCell>{item.sku ?? '—'}</TableCell>
                  <TableCell>
                    <div className='flex items-center space-x-4'>
                      {image && (
                        <Image
                          src={image}
                          alt={item.productName ?? ''}
                          width={48}
                          height={48}
                          className='h-12 w-12 rounded object-cover'
                          unoptimized
                        />
                      )}
                      <span>{item.productName ?? '—'}</span>
                    </div>
                  </TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{formatVnd(item.finalPrice)}</TableCell>
                  <TableCell>
                    {formatVnd((item.finalPrice ?? 0) * item.quantity)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default SummaryForm;
