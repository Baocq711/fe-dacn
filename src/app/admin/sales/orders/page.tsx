'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Loader2, MoreVertical, Package, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getManagementOrder,
  listOrders,
  updateOrderStatus,
} from '@/features/order/services/order.service';
import type { Order, OrderDetail } from '@/features/order/types/order.types';

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packing'
  | 'handed_to_carrier'
  | 'delivering'
  | 'completed'
  | 'cancelled'
  | 'returned'
  | 'refunded';

const STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'pending' },
  { label: 'Đã xác nhận', value: 'confirmed' },
  { label: 'Đang đóng gói', value: 'packing' },
  { label: 'Đang giao', value: 'delivering' },
  { label: 'Hoàn thành', value: 'completed' },
  { label: 'Đã hủy', value: 'cancelled' },
];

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

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'packing',
  packing: 'handed_to_carrier',
  handed_to_carrier: 'delivering',
  delivering: 'completed',
};

const NEXT_STATUS_LABEL: Partial<Record<OrderStatus, string>> = {
  pending: 'Xác nhận',
  confirmed: 'Đóng gói',
  packing: 'Bàn giao vận chuyển',
  handed_to_carrier: 'Đang giao',
  delivering: 'Hoàn thành',
};

const formatMoney = (value?: number) => (value ?? 0).toLocaleString('vi-VN');

const OrderPreview = ({
  orderId,
  open,
  onClose,
}: {
  orderId: string | null;
  open: boolean;
  onClose: () => void;
}) => {
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !orderId) return;

    let mounted = true;
    setLoading(true);
    getManagementOrder(orderId)
      .then((data) => {
        if (mounted) setOrderDetail(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [open, orderId]);

  const order = orderDetail?.order;
  const items = orderDetail?.orderItems ?? orderDetail?.items ?? [];

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
    >
      <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Chi tiết đơn #{orderId?.slice(0, 8)}</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className='flex justify-center py-10'>
            <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
          </div>
        ) : order ? (
          <div className='space-y-4'>
            <div>
              <p className='text-sm text-gray-500'>Mã đơn</p>
              <p className='font-mono text-sm'>{order.orderId}</p>
            </div>
            <div>
              <p className='text-sm text-gray-500'>Sản phẩm</p>
              {items.length === 0 ? (
                <p className='text-sm text-gray-500'>Không có item.</p>
              ) : (
                items.map((item) => (
                  <div
                    key={
                      item.orderItemId ?? `${item.productId}-${item.variantId}`
                    }
                    className='text-sm'
                  >
                    {item.productName ?? item.variantName ?? 'Sản phẩm'} x
                    {item.quantity} - {formatMoney(item.finalPrice)}₫
                  </div>
                ))
              )}
            </div>
            <div>
              <p className='text-sm text-gray-500'>Tổng tiền</p>
              <p className='font-semibold'>{formatMoney(order.finalAmount)}₫</p>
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
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<OrderStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listOrders({
        page,
        limit: 20,
        orderBy: 'created_at',
        order: 0,
        status: activeTab === 'ALL' ? undefined : activeTab,
        search: search || undefined,
      });
      setOrders(data.orders ?? []);
    } catch {
      toast.error('Không thể tải danh sách đơn hàng');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => orders, [orders]);

  const handleUpdateStatus = async (order: Order) => {
    const nextStatus = NEXT_STATUS[order.status as OrderStatus];
    if (!nextStatus) return;

    try {
      await updateOrderStatus(order.orderId, nextStatus);
      toast.success('Đã cập nhật trạng thái đơn hàng');
      await loadOrders();
    } catch {
      toast.error('Cập nhật trạng thái thất bại');
    }
  };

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
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        </div>
      </div>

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

      {loading ? (
        <div className='flex justify-center py-16'>
          <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className='py-12 text-center'>
          <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-gray-500'>Không có đơn hàng nào.</p>
        </div>
      ) : (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Tổng tiền</TableHead>
                <TableHead>Thanh toán</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead className='text-right'>Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => {
                const orderStatus = order.status as OrderStatus;
                const nextStatus = NEXT_STATUS[orderStatus];

                return (
                  <TableRow
                    key={order.orderId}
                    className='cursor-pointer hover:bg-gray-50'
                    onClick={() =>
                      router.push(`/admin/sales/orders/${order.orderId}`)
                    }
                  >
                    <TableCell className='font-mono text-xs'>
                      {order.orderId.slice(0, 8)}...
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className='font-medium'>
                          {order.userId?.slice(0, 8) ?? 'N/A'}
                        </p>
                        <p className='text-xs text-gray-500'>User ID</p>
                      </div>
                    </TableCell>
                    <TableCell className='font-medium'>
                      {formatMoney(order.finalAmount)}₫
                    </TableCell>
                    <TableCell>{order.paymentMethod ?? 'N/A'}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          STATUS_COLORS[order.status] ??
                          'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('vi-VN')
                        : 'N/A'}
                    </TableCell>
                    <TableCell
                      className='text-right'
                      onClick={(event) => event.stopPropagation()}
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                          >
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onClick={() => setPreviewId(order.orderId)}
                          >
                            <Eye className='mr-2 h-4 w-4' />
                            Xem nhanh
                          </DropdownMenuItem>
                          {nextStatus && (
                            <DropdownMenuItem
                              onClick={() => handleUpdateStatus(order)}
                            >
                              {NEXT_STATUS_LABEL[orderStatus]}
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <OrderPreview
        orderId={previewId}
        open={Boolean(previewId)}
        onClose={() => setPreviewId(null)}
      />
    </div>
  );
};

export default AdminOrdersPage;
