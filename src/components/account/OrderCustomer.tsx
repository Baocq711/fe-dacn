'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableHeader,
} from '@/components/ui/table';
import { Package, FilterIcon, MoreVertical, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Dialog } from '@radix-ui/react-dialog';
import { DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';
import { createReturn } from '@/features/order/services/order.service';
import { toast } from 'sonner';

type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKING'
  | 'HANDED_TO_CARRIER'
  | 'SHIPPING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED';

const STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Đang giao', value: 'SHIPPING' },
  { label: 'Hoàn thành', value: 'COMPLETED' },
  { label: 'Đã hủy', value: 'CANCELLED' },
];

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

const orders = [
  {
    id: 'order_12345678',
    created_at: '2024-08-15T10:30:00Z',
    final_amount: 1500000,
    payment_method: 'Thanh toán khi nhận hàng',
    status: 'PENDING' as OrderStatus,
    items: [
      {
        id: 'p1',
        name: 'Black T-Shirt',
        image: '/images/products/black-tshirt.jpg',
        qty: 2,
      },
      {
        id: 'p2',
        name: 'White Socks',
        image: '/images/products/white-socks.jpg',
        qty: 1,
      },
    ],
  },
  {
    id: 'order_87654321',
    created_at: '2024-08-10T14:45:00Z',
    final_amount: 750000,
    payment_method: 'Thẻ tín dụng',
    status: 'COMPLETED' as OrderStatus,
    items: [
      {
        id: 'p3',
        name: 'Blue Jeans',
        image: '/images/products/blue-jeans.jpg',
        qty: 1,
      },
    ],
  },
  {
    id: 'order_11223344',
    created_at: '2024-08-12T09:20:00Z',
    final_amount: 500000,
    payment_method: 'Ví điện tử',
    status: 'SHIPPING' as OrderStatus,
    items: [
      {
        id: 'p4',
        name: 'Black Hoodie',
        image: '/images/products/black-hoodie.jpg',
        qty: 1,
      },
      { id: 'p5', name: 'Cap', image: '/images/products/cap.jpg', qty: 2 },
    ],
  },
];

const orderTimeline = [
  { status: 'Order Placed', timestamp: '2024-08-15T10:30:00Z' },
  { status: 'Order Confirmed', timestamp: '2024-08-16T14:00:00Z' },
  { status: 'Shipped', timestamp: '2024-08-17T09:00:00Z' },
  { status: 'Delivered', timestamp: '2024-08-20T15:30:00Z' },
];

const OrderCustomer = () => {
  const [activeTab, setActiveTab] = useState<OrderStatus | 'ALL'>('ALL');
  const [_page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<
    (typeof orders)[number] | null
  >(null);
  const [openOrderDetails, setOpenOrderDetails] = useState(false);
  const [returnDialogOrderId, setReturnDialogOrderId] = useState<string | null>(
    null,
  );
  const [returnReason, setReturnReason] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const router = useRouter();

  const handleReorder = async (order: (typeof orders)[number]) => {
    alert('Reorder: ' + order.id);
    router.push('/cart');
  };

  const handleOpenOrderDetails = (order: (typeof orders)[number]) => {
    setSelectedOrder(order);
    setOpenOrderDetails(true);
  };

  const filteredOrders =
    activeTab === 'ALL' ? orders : orders.filter((o) => o.status === activeTab);

  return (
    <div className='ml-4 rounded-lg bg-white p-4 shadow-md'>
      <div className='mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div>
          <h1 className='text-2xl font-bold'>My Orders</h1>
          <p className='text-gray-600'>Here are your available orders.</p>
        </div>
        <div className='flex w-full items-center gap-2 md:w-auto'>
          <Input
            type='text'
            placeholder='Search orders...'
            className='mt-0 min-w-0 flex-1 md:w-auto md:flex-none'
          />
          <div className='md:hidden'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  size='sm'
                  className='inline-flex items-center gap-2'
                >
                  <FilterIcon className='h-4 w-4' />
                  <span>
                    {STATUS_TABS.find((tab) => tab.value === activeTab)?.label}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='w-52'
              >
                {STATUS_TABS.map((tab) => (
                  <DropdownMenuItem
                    key={tab.value}
                    onClick={() => {
                      setActiveTab(tab.value);
                      setPage(1);
                    }}
                    className={
                      activeTab === tab.value ? 'text-primary font-medium' : ''
                    }
                  >
                    {tab.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Status tabs - desktop */}
      <div className='mb-4 hidden flex-wrap gap-2 border-b pb-3 md:flex'>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab.value
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            onClick={() => {
              setActiveTab(tab.value);
              setPage(1);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {filteredOrders.length === 0 ? (
        <div className='py-12 text-center'>
          <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-gray-500'>No orders found.</p>
        </div>
      ) : (
        <div className='flex flex-col gap-6 md:flex-row'>
          {/* left side */}
          <div className='w-full overflow-x-auto border-r md:w-4/5'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Order Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className='hover:bg-gray-50'
                    onClick={() => setSelectedOrder(order)}
                    style={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenOrderDetails(order);
                        }}
                        className='flex items-center gap-1 text-[#ff786cff] hover:underline'
                      >
                        {order.id}
                      </button>
                    </TableCell>
                    <TableCell>
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-3'>
                        <Image
                          src={order.items?.[0]?.image ?? '/placeholder.png'}
                          alt={order.items?.[0]?.name ?? 'Product'}
                          width={40}
                          height={40}
                          className='h-10 w-10 rounded object-cover'
                        />
                        <div className='flex flex-col'>
                          <span className='text-sm font-medium'>
                            {order.items?.[0]?.name}
                          </span>
                          {order.items && order.items.length > 1 && (
                            <span className='text-xs text-gray-500'>
                              +{order.items.length - 1} more items
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {order.final_amount.toLocaleString()} VND
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className='rounded p-1 hover:bg-gray-100'>
                            <MoreVertical
                              className='h-5 w-5 text-gray-600'
                              aria-hidden
                            />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem asChild>
                            <Button
                              variant='ghost'
                              size='sm'
                              className='w-full justify-start'
                              onClick={() =>
                                router.push(`/account/orders/${order.id}`)
                              }
                            >
                              View Details
                            </Button>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              handleReorder(order);
                            }}
                          >
                            Reorder
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setReturnReason('');
                              setReturnDialogOrderId(order.id);
                            }}
                          >
                            Return
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* right side */}
          <div className='w-full md:w-1/5'>
            <div className='rounded-lg border p-4'>
              <h3 className='mb-2 flex items-center gap-2 text-lg font-medium text-gray-800'>
                Order Overview
              </h3>
              <p className='mb-4 border-b pb-4 text-sm text-gray-600'>
                Total Orders: {filteredOrders.length}
              </p>
              <p className='mb-4 border-b pb-4 text-sm text-gray-600'>
                Total Spent:{' '}
                {orders
                  .reduce((sum, o) => sum + o.final_amount, 0)
                  .toLocaleString()}{' '}
                VND
              </p>
              <p className='pb-4 text-sm text-gray-600'>
                Most Recent Order:{' '}
                {orders[0]
                  ? new Date(orders[0].created_at).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
            <div className='mt-4 rounded-lg border p-4'>
              <h3 className='mb-2 flex items-center gap-2 text-lg font-medium text-gray-800'>
                Quick Reorder
              </h3>
              <p className='mb-4 text-sm text-gray-600'>
                Reorder your most recent purchase with one click.
              </p>

              <div>
                <Button
                  className='bg-primary w-full rounded-full text-white'
                  onClick={() => handleReorder(orders[0])}
                >
                  Reorder Last Purchase
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <Dialog
        open={openOrderDetails}
        onOpenChange={setOpenOrderDetails}
      >
        <DialogContent className='overflow-y-auto sm:max-h-[80vh]'>
          <DialogTitle className='text-lg font-medium'>
            Order Details
          </DialogTitle>
          {selectedOrder ? (
            <div>
              <div className='mb-4 flex items-center gap-4'>
                <h2 className='mb-2 text-xl font-semibold'>
                  Order ID: {selectedOrder.id}
                </h2>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[selectedOrder.status]}`}
                >
                  {selectedOrder.status}
                </span>
              </div>
              <div>
                <h3 className='mb-2 text-lg font-medium'>Address</h3>
                <div className='gap-2 rounded border p-4 font-semibold text-gray-600'>
                  <div className='text-primary mb-1 flex items-center gap-2'>
                    <MapPin className='size-4' />
                    <h4>Shipping Address</h4>
                  </div>
                  <p className='text-sm text-gray-500'>
                    123 Main St, Springfield
                  </p>
                </div>
              </div>
              <div className='mt-4 border-t'>
                <h3 className='mt-4 mb-2 text-lg font-medium'>Order Summary</h3>
                <div className='space-y-2'>
                  {selectedOrder.items?.map((item) => (
                    <div
                      key={item.id}
                      className='flex items-center gap-4 border-b pb-2'
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={48}
                        height={48}
                        className='h-12 w-12 rounded object-cover'
                      />
                      <div>
                        <p className='font-medium'>{item.name}</p>
                        <p className='text-sm text-gray-500'>Qty: {item.qty}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className='mt-4 flex justify-end gap-4'>
                  <div className='text-right'>
                    <p className='text-sm text-gray-500'>Total Amount</p>
                    <p className='text-lg font-semibold text-[#ff786cff]'>
                      {selectedOrder.final_amount.toLocaleString()} VND
                    </p>
                  </div>
                </div>
              </div>
              <div className='mt-4 border-t pt-4'>
                <h3 className='text-lg font-medium'>Tracking Information</h3>
                <div>
                  <p className='text-sm text-gray-500'>
                    Carrier: Giao hàng nhanh
                  </p>
                  <p className='text-sm text-gray-500'>
                    Tracking Number: GHN123456789
                  </p>
                  <Button
                    variant='outline'
                    size='sm'
                    className='mt-2'
                  >
                    Track Package
                  </Button>
                </div>
              </div>
              <div className='mt-4 border-t pt-4'>
                <h3 className='text-lg font-medium'>Order Timeline</h3>
                <div className='relative'>
                  <div className='absolute top-0 bottom-0 left-4 w-px bg-gray-200' />
                  <div className='space-y-6'>
                    {orderTimeline.map((event, idx) => (
                      <div
                        key={idx}
                        className='flex items-start gap-4 pl-10'
                      >
                        <div className='-ml-10 flex items-start'>
                          <div className='mt-1 h-3 w-3 rounded-full bg-gray-300 shadow-sm ring-2 ring-white' />
                        </div>
                        <div>
                          <p className='text-sm font-medium'>{event.status}</p>
                          <p className='text-xs text-gray-500'>
                            {new Date(event.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <Button
                  variant='outline'
                  className='mt-6 w-full rounded-full'
                  onClick={() => {
                    alert('Order cancelled: ' + selectedOrder.id);
                  }}
                >
                  Cancel Order
                </Button>
              </div>
            </div>
          ) : (
            <p>No order selected.</p>
          )}
        </DialogContent>
      </Dialog>
      {/* Return dialog */}
      <Dialog
        open={returnDialogOrderId !== null}
        onOpenChange={(open) => {
          if (!open) setReturnDialogOrderId(null);
        }}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogTitle>Yêu cầu hoàn trả</DialogTitle>
          <DialogDescription>Nhập lý do hoàn trả đơn hàng.</DialogDescription>
          <div className='flex flex-col gap-4'>
            <div>
              <label className='mb-1 block text-sm font-medium'>Lý do *</label>
              <textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                rows={3}
                className='w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none'
                placeholder='Nhập lý do hoàn trả...'
              />
            </div>
            <div className='flex justify-end gap-2'>
              <Button
                variant='outline'
                onClick={() => setReturnDialogOrderId(null)}
                disabled={submittingReturn}
              >
                Hủy
              </Button>
              <Button
                disabled={submittingReturn}
                onClick={async () => {
                  if (!returnReason.trim()) {
                    toast.error('Vui lòng nhập lý do');
                    return;
                  }
                  if (!returnDialogOrderId) return;
                  setSubmittingReturn(true);
                  try {
                    await createReturn(returnDialogOrderId, {
                      reason: returnReason.trim(),
                      returnOrderItems: [],
                      shipmentAddress: {
                        name: '',
                        phone: '',
                        provinceCode: '',
                        districtCode: '',
                        wardCode: '',
                        detail: '',
                      },
                    });
                    toast.success('Yêu cầu hoàn trả đã được gửi');
                    setReturnDialogOrderId(null);
                  } catch {
                    toast.error('Gửi yêu cầu hoàn trả thất bại');
                  } finally {
                    setSubmittingReturn(false);
                  }
                }}
              >
                Gửi yêu cầu
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderCustomer;
