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
import orderList from '@/lib/mockData/mockOrder';
import { useState } from 'react';
import { OrderStatus } from '@/types/order';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

const _STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Đang đóng gói', value: 'PACKING' },
  { label: 'Đã giao cho đơn vị vận chuyển', value: 'HANDED_TO_CARRIER' },
  { label: 'Đang giao hàng', value: 'SHIPPING' },
  { label: 'Hoàn thành', value: 'COMPLETED' },
  { label: 'Hủy đơn', value: 'CANCELLED' },
  { label: 'Trả hàng', value: 'RETURNED' },
  { label: 'Hoàn tiền', value: 'REFUNDED' },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  PACKING: 'bg-orange-100 text-orange-800',
  HANDED_TO_CARRIER: 'bg-purple-100 text-purple-800',
  SHIPPING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  RETURNED: 'bg-gray-100 text-gray-800',
  REFUNDED: 'bg-blue-100 text-blue-800',
};

const _NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PACKING',
  PACKING: 'HANDED_TO_CARRIER',
  HANDED_TO_CARRIER: 'SHIPPING',
  SHIPPING: 'COMPLETED',
};

const NEXT_STATUS_LABEL: Partial<Record<OrderStatus, string>> = {
  PENDING: 'Xác nhận',
  CONFIRMED: 'Đang xử lý',
  PACKING: 'Đang đóng gói',
  HANDED_TO_CARRIER: 'Đã giao cho đơn vị vận chuyển',
  SHIPPING: 'Đang giao hàng',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Hủy đơn',
  RETURNED: 'Trả hàng',
  REFUNDED: 'Hoàn tiền',
};

const SummaryForm = () => {
  const [showPayment, setShowPayment] = useState(false);
  const [openAttachment, setOpenAttachment] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const raw = String(orderList[0].status ?? '');
  const initialKey = raw.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const [currentStatus, setCurrentStatus] = useState<string>(initialKey);

  const handleSelectChange = (orderId: string, newKey: string) => {
    setCurrentStatus(newKey);
  };

  return (
    <div className='p-6'>
      <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2'>
        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Order Date:</span>
          <span className='pr-2 text-right'>
            {new Date(orderList[0].orderDate).toLocaleString()}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>
            Total Amount:
          </span>
          <span className='pr-2 text-right font-semibold text-[#ff786cff]'>
            ${orderList[0].totalAmount.toFixed(2)}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Status:</span>
          {(() => {
            const statusKey = currentStatus;
            const statusClass =
              STATUS_COLORS[statusKey] ?? 'bg-gray-100 text-gray-600';

            const options = Object.entries(NEXT_STATUS_LABEL);

            return (
              <Select
                value={statusKey}
                onValueChange={(value) =>
                  handleSelectChange(orderList[0].id, value)
                }
              >
                <SelectTrigger
                  className={`ml-2 h-8 w-fit rounded-md border ${statusClass}`}
                >
                  <SelectValue placeholder={raw} />
                </SelectTrigger>
                <SelectContent>
                  {!options.some(([k]) => k === statusKey) && (
                    <SelectItem value={statusKey}>{raw}</SelectItem>
                  )}
                  {options.map(([key, label]) => (
                    <SelectItem
                      key={key}
                      value={key}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          })()}
        </p>

        <div>
          <p
            onClick={() => setShowPayment(!showPayment)}
            className='flex cursor-pointer items-end justify-between'
          >
            <span className='mr-2 font-semibold text-black'>Payment:</span>
            <span className='pr-2 text-right'>
              {orderList[0].payment.method} - {orderList[0].payment.status}
            </span>
          </p>

          {showPayment && (
            <div className='mt-3 space-y-2 border-t pt-3 text-sm text-gray-600'>
              <p>
                <strong>Transaction ID:</strong>{' '}
                {orderList[0].payment.transactionId}
              </p>
              <p>
                <strong>Amount:</strong> ${orderList[0].payment.amount}
              </p>
              <p>
                <strong>Status:</strong> {orderList[0].payment.status}
              </p>
              <p>
                <strong>Paid At:</strong>{' '}
                {new Date(orderList[0].payment.paidAt).toLocaleString()}
              </p>
              <p>
                <strong>Attachments:</strong>{' '}
                {orderList[0].payment.attachments.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => {
                      setSelectedFile(file);
                      setOpenAttachment(true);
                    }}
                    className='text-[#ff786cff] hover:underline'
                  >
                    View {file.filename}
                  </button>
                ))}
                <Dialog
                  open={openAttachment}
                  onOpenChange={setOpenAttachment}
                >
                  <DialogContent className='max-w-2xl'>
                    <DialogHeader>
                      <DialogTitle>{selectedFile?.filename}</DialogTitle>
                    </DialogHeader>

                    <iframe
                      src={selectedFile?.url}
                      className='h-125 w-full rounded-md border'
                    />

                    <DialogFooter>
                      <Button
                        variant='outline'
                        onClick={() => setOpenAttachment(false)}
                      >
                        Close
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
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
          <span className='pr-2 text-right'>
            {orderList[0].customerName.name}
          </span>
        </p>

        <p className='flex min-w-0 items-end justify-between gap-2'>
          <span className='text-black-600 mr-2 font-semibold'>Email:</span>
          <span className='min-w-0 pr-2 text-right break-all'>
            {orderList[0].customerName.email}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Phone:</span>
          <span className='pr-2 text-right'>
            {orderList[0].customerName.phone || 'N/A'}
          </span>
        </p>

        <p className='flex items-end justify-between'>
          <span className='text-black-600 mr-2 font-semibold'>Address:</span>
          <span className='pr-2 text-right'>
            {orderList[0].customerName.address || 'N/A'}
          </span>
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
            {orderList[0].items.map((item) => (
              <TableRow key={item.productId}>
                <TableCell>{item.productId}</TableCell>
                <TableCell>
                  <div className='flex items-center space-x-4'>
                    <Image
                      src={item.img}
                      alt={item.name}
                      width={48}
                      height={48}
                      className='h-12 w-12 rounded object-cover'
                      unoptimized
                    />
                    <span>{item.name}</span>
                  </div>
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>${item.price.toFixed(2)}</TableCell>
                <TableCell>
                  ${(item.quantity * item.price).toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default SummaryForm;
