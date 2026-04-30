'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MoreVertical, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Eye } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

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

// import type { OrderStatus } from '@/types';
import orderList from '@/lib/mockData/mockOrder';
const STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Đang đóng gói', value: 'PACKING' },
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

const _NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PACKING',
  PACKING: 'HANDED_TO_CARRIER',
  HANDED_TO_CARRIER: 'SHIPPING',
  SHIPPING: 'COMPLETED',
};

const _NEXT_STATUS_LABEL: Partial<Record<OrderStatus, string>> = {
  PENDING: 'Xác nhận',
  CONFIRMED: 'Đóng gói',
  PACKING: 'Giao cho vận chuyển',
  HANDED_TO_CARRIER: 'Đang giao',
  SHIPPING: 'Hoàn thành',
};

// Order detail dialog for quick preview
const OrderPreview = ({
  orderId,
  open,
  onClose,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
}) => {
  const order = orderList.find((o) => o.id === orderId);

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
    >
      <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Chi tiết đơn #{orderId.slice(0, 8)}</DialogTitle>
        </DialogHeader>
        {order ? (
          <div className='space-y-4'>
            <div>
              <p className='text-sm text-gray-500'>Khách hàng</p>
              <p className='font-medium'>{order.customerName.name}</p>
              <p className='text-sm text-gray-500'>
                {order.customerName.email}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-500'>Sản phẩm</p>
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className='text-sm'
                >
                  {item.name} x{item.quantity} -{' '}
                  {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                </div>
              ))}
            </div>
            <div>
              <p className='text-sm text-gray-500'>Tổng tiền</p>
              <p className='font-semibold'>
                {order.totalAmount.toLocaleString('vi-VN')}₫
              </p>
            </div>
          </div>
        ) : (
          <p className='text-gray-500'>Không tìm thấy.</p>
        )}
      </DialogContent>
    </Dialog>
  );
};

const AdminOrdersPage = () => {
  const [_selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [_openReview, setOpenReview] = useState(false);
  const [activeTab, setActiveTab] = useState<OrderStatus | 'ALL'>('ALL');
  const [_page, setPage] = useState(1);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const filteredOrders =
    activeTab === 'ALL'
      ? orderList
      : orderList.filter((o) => o.status === activeTab);
  const router = useRouter();

  return (
    <div className='container mx-auto mt-6 rounded-lg bg-white px-4 py-6 shadow'>
      <div className='mb-2 flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <h1 className='mb-6 text-2xl font-bold'>Quản lý đơn hàng</h1>
        <div className='relative mb-4 w-full md:w-1/3'>
          <Search className='absolute top-3 left-3 h-4 w-4 text-gray-400' />
          <Input
            type='text'
            placeholder='Tìm kiếm đơn hàng...'
            className='w-full rounded-full bg-gray-100 pr-4 pl-9 text-sm focus-visible:ring-2'
          />
        </div>
      </div>

      {/* Status tabs */}
      <div className='mb-6 flex flex-wrap gap-2'>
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

      {/* Table */}
      {filteredOrders.length === 0 ? (
        <div className='py-12 text-center'>
          <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-gray-500'>Không có đơn hàng nào.</p>
        </div>
      ) : (
        <div className='overflow-x-auto'>
          {/* <table className='w-full text-sm'>
            <thead className='border-b bg-gray-50 text-left'>
              <tr>
                <th className='px-4 py-3 font-medium text-gray-600'>Mã đơn</th>
                <th className='px-4 py-3 font-medium text-gray-600'>
                  Khách hàng
                </th>
                <th className='px-4 py-3 font-medium text-gray-600'>
                  Tổng tiền
                </th>
                <th className='px-4 py-3 font-medium text-gray-600'>
                  Thanh toán
                </th>
                <th className='px-4 py-3 font-medium text-gray-600'>
                  Trạng thái
                </th>
                <th className='px-4 py-3 font-medium text-gray-600'>Ngày</th>
                <th className='px-4 py-3 font-medium text-gray-600'>
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const orderStatus = order.status as OrderStatus;

                return (
                  <tr
                    key={order.id}
                    className='border-b hover:bg-gray-50'
                  >
                    <td className='px-4 py-3 font-mono text-xs'>
                      {order.id.slice(0, 8)}...
                    </td>
                    <td className='px-4 py-3'>
                      <div>
                        <p className='font-medium'>
                          {order.customerName.name}
                        </p>
                        <p className='text-xs text-gray-500'>
                          {order.customerName.phone}
                        </p>
                      </div>
                    </td>
                    <td className='px-4 py-3 font-medium'>
                      {order.totalAmount.toLocaleString('vi-VN')}₫
                    </td>
                    <td className='px-4 py-3 text-xs'>
                      {order.payment.method}
                    </td>
                    <td className='px-4 py-3'>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLORS[orderStatus] ?? 'bg-gray-100'}`}
                      >
                        {orderStatus}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-xs text-gray-500'>
                      {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-1'>
                        <Button
                          variant='ghost'
                          size='icon'
                          onClick={() => setPreviewId(order.id)}
                        >
                          <Eye className='h-4 w-4' />
                        </Button>
                        {NEXT_STATUS[orderStatus] && (
                          <Button
                            size='sm'
                            disabled={updateStatus.isPending}
                            onClick={() =>
                              updateStatus.mutate({
                                id: order.id,
                                data: {
                                  status: NEXT_STATUS[orderStatus]!,
                                },
                              })
                            }
                          >
                            {NEXT_STATUS_LABEL[orderStatus]}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table> */}
          <Table>
            <TableHeader className='text-md font-semibold'>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Shipping Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orderList.map((order) => (
                <TableRow
                  key={order.id}
                  className='cursor-pointer hover:bg-gray-50'
                  onClick={() => {
                    setSelectedOrder(order.id);
                    router.push(`/admin/sales/orders/${order.id}`);
                  }}
                >
                  <TableCell>{order.id}</TableCell>
                  <TableCell>{order.orderDate}</TableCell>
                  <TableCell>
                    <div className='flex items-center gap-3'>
                      <Image
                        src={
                          order.items?.[0]?.img || '/placeholder-product.png'
                        }
                        alt={order.items?.[0]?.name || 'Product Image'}
                        width={40}
                        height={40}
                        className='h-10 w-10 rounded object-cover'
                        unoptimized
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
                    {order.totalAmount.toLocaleString('vi-VN')}₫
                  </TableCell>
                  <TableCell>{order.payment?.method}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLORS[order.status] ?? 'bg-gray-100'}`}
                    >
                      {order.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {order.orderTimeline?.[order.orderTimeline.length - 1]
                      ?.status || 'N/A'}
                  </TableCell>

                  <TableCell>
                    <div className='flex items-center'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                            aria-label={`Actions for ${order.id}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className='h-4 w-4 text-gray-600' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onSelect={() => {
                              setSelectedOrder(order.id);
                              setOpenReview(true);
                            }}
                          >
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => {
                              router.push(`/admin/role/edit?id=${order.id}`);
                            }}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => {
                              /* TODO: delete handler */
                            }}
                            className='text-red-500'
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Preview Dialog */}
      {previewId && (
        <OrderPreview
          orderId={previewId}
          open={!!previewId}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
};

export default AdminOrdersPage;
