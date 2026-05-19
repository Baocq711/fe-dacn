'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, Loader2, Package, Eye, MoveRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  listOrders,
  updateOrderStatus,
  getManagementOrder,
} from '@/features/order/services/order.service';
import { refundPayment } from '@/features/payment/services/payment.service';
import type { Order, OrderDetail } from '@/features/order/types/order.types';
import { toast } from 'sonner';

type RefundStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REFUNDED';

const STATUS_TABS: { label: string; value: RefundStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Refunded', value: 'REFUNDED' },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-blue-100 text-blue-800',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
};

const columns = [
  { key: 'orderId', label: 'Request ID' },
  { key: 'userId', label: 'User ID' },
  { key: 'createdAt', label: 'Date' },
  { key: 'finalAmount', label: 'Total Amount' },
  { key: 'paymentMethod', label: 'Payment Method' },
  { key: 'status', label: 'Status' },
];

// Refund detail dialog
const RefundPreview = ({
  orderId,
  open,
  onClose,
  onUpdateStatus,
  onRefund,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: string) => void;
  onRefund: (orderId: string) => void;
}) => {
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  useEffect(() => {
    if (!open || !orderId) return;
    setLoading(true);
    getManagementOrder(orderId)
      .then((d) => {
        setDetail(d);
        setSelectedStatus(d?.order?.status ?? '');
      })
      .finally(() => setLoading(false));
  }, [open, orderId]);

  const order = detail?.order;

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
    >
      <DialogContent className='max-h-[90vh] w-[50vw] max-w-225 overflow-auto'>
        <DialogHeader>
          <DialogTitle>Chi tiết hoàn hàng #{orderId.slice(0, 8)}</DialogTitle>
          <DialogDescription>
            Xem xét chi tiết yêu cầu hoàn hàng và cập nhật trạng thái hoặc xử lý
            hoàn tiền.
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className='flex justify-center py-8'>
            <Loader2 className='h-6 w-6 animate-spin' />
          </div>
        ) : order ? (
          <div className='space-y-4 rounded-2xl p-4'>
            <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
              <p>
                <span className='font-medium text-gray-600'>Mã đơn hàng:</span>{' '}
                {order.orderId}
              </p>
              <p>
                <span className='font-medium text-gray-600'>Người dùng:</span>{' '}
                {order.userId ?? '—'}
              </p>
              <p>
                <span className='font-medium text-gray-600'>Ngày tạo:</span>{' '}
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString()
                  : '—'}
              </p>
              <p>
                <span className='font-medium text-gray-600'>Tổng số tiền:</span>{' '}
                {order.finalAmount?.toLocaleString('vi-VN') ?? '—'}₫
              </p>
              <p>
                <span className='font-medium text-gray-600'>
                  Phương thức thanh toán:
                </span>{' '}
                {order.paymentMethod ?? '—'}
              </p>
              <p>
                <span className='font-medium text-gray-600'>
                  Trạng thái thanh toán:
                </span>{' '}
                {order.paymentStatus ?? '—'}
              </p>
              <p>
                <span className='font-medium text-gray-600'>Ghi chú:</span>{' '}
                {order.note ?? '—'}
              </p>
              <div className='flex items-center gap-2'>
                <span className='font-medium text-gray-600'>Trạng thái:</span>
                <Select
                  value={selectedStatus}
                  onValueChange={setSelectedStatus}
                >
                  <SelectTrigger
                    className={`ml-2 h-8 w-44 ${STATUS_COLORS[selectedStatus] ?? 'bg-gray-100 text-gray-600'}`}
                  >
                    <SelectValue placeholder='Select status' />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                      <SelectItem
                        key={key}
                        value={key}
                      >
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {detail?.orderItems && detail.orderItems.length > 0 && (
              <div className='border-t pt-4'>
                <h3 className='mb-3 text-base font-semibold'>Items</h3>
                <div className='space-y-2 rounded-xl border p-3'>
                  {detail.orderItems.map((item: any, idx: number) => (
                    <div
                      key={item.orderItemId ?? idx}
                      className='flex items-center gap-4 p-2 hover:bg-gray-50'
                    >
                      <div className='flex-1'>
                        <p className='text-sm font-medium'>
                          {item.variantId ?? 'Item'}
                        </p>
                        <p className='text-xs text-gray-500'>
                          Qty: {item.quantity ?? 1}
                        </p>
                      </div>
                      <p className='text-primary text-sm font-semibold'>
                        {item.unitPrice?.toLocaleString('vi-VN') ?? '—'}₫
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className='py-4 text-gray-500'>Không tìm thấy chi tiết.</p>
        )}
        <DialogFooter className='gap-2'>
          <Button
            variant='outline'
            onClick={onClose}
          >
            Đóng
          </Button>
          {order && (
            <>
              <Button
                variant='outline'
                onClick={() => {
                  onUpdateStatus(orderId, selectedStatus);
                  onClose();
                }}
              >
                Cập nhật trạng thái
              </Button>
              <Button
                className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80'
                onClick={() => {
                  onRefund(orderId);
                  onClose();
                }}
              >
                Xử lý hoàn tiền
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const AdminOrdersRefundsPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<RefundStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [_sortBy, setSortBy] = useState('createdAt_desc');
  const [filters, setFilters] = useState({ query: '' });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const loadOrders = useCallback(async () => {
    setLoadingData(true);
    try {
      const params: Record<string, any> = {
        orderType: 'return',
        page,
        limit: 20,
      };
      if (activeTab !== 'ALL') params.status = activeTab;
      const res = await listOrders(params);
      setOrders(res.orders ?? []);
      setTotalPages(res.pagination?.totalPages ?? 1);
    } catch {
      toast.error('Failed to load refund orders');
    } finally {
      setLoadingData(false);
    }
  }, [activeTab, page]);

  useEffect(() => {
    loadOrders();
  }, [activeTab, loadOrders, page]);

  const filteredOrders = orders.filter((order) => {
    if (!filters.query) return true;
    const q = filters.query.toLowerCase();
    return (
      order.orderId.toLowerCase().includes(q) ||
      (order.userId?.toLowerCase().includes(q) ?? false)
    );
  });

  const handleUpdateStatus = async (
    orderId: string,
    status: string,
  ) => {
    try {
      await updateOrderStatus(orderId, {
        status: status as Parameters<typeof updateOrderStatus>[1]['status'],
      });
      toast.success('Status updated');
      await loadOrders();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleRefund = async (orderId: string) => {
    try {
      await refundPayment(orderId, { reason: 'Admin processed refund' });
      toast.success('Refund processed successfully');
      await loadOrders();
    } catch {
      toast.error('Failed to process refund');
    }
  };

  return (
    <div className='container mx-auto mt-6 rounded-lg bg-white px-4 py-6 shadow'>
      <div className='mb-2 flex flex-col gap-4 p-2 md:flex-row md:items-center md:justify-between'>
        <h1 className='mb-2 text-2xl font-bold'>Quản lý hoàn tiền</h1>
        <div className='shrink-0'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/orders'>
                  Quản lý đơn hàng &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Quản lý hoàn tiền
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className='mt-2 mb-2 w-full p-2'>
        <div className='relative w-full max-w-md'>
          <Search className='absolute top-3 left-3 h-4 w-4 text-gray-400' />
          <Input
            type='text'
            placeholder='Tìm kiếm theo ID đơn hàng hoặc ID người dùng...'
            value={filters.query}
            onChange={(e) =>
              setFilters((f) => ({ ...f, query: e.target.value }))
            }
            className='w-full px-3 py-2 pl-10'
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
      {loadingData ? (
        <div className='flex justify-center py-12'>
          <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className='py-12 text-center'>
          <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-gray-500'>Không tìm thấy yêu cầu hoàn tiền.</p>
        </div>
      ) : (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox
                    checked={
                      filteredOrders.length > 0 &&
                      filteredOrders.every((o) =>
                        selectedIds.includes(o.orderId),
                      )
                    }
                    onCheckedChange={(checked) =>
                      setSelectedIds(
                        checked === true
                          ? filteredOrders.map((o) => o.orderId)
                          : [],
                      )
                    }
                    onClick={(e) => e.stopPropagation()}
                  />
                </TableHead>
                {columns.map((col) => (
                  <TableHead
                    key={col.key}
                    className='cursor-pointer'
                    onClick={() =>
                      setSortBy((prev) =>
                        prev === `${col.key}_asc`
                          ? `${col.key}_desc`
                          : `${col.key}_asc`,
                      )
                    }
                  >
                    <div className='flex items-center gap-1'>
                      {col.label}
                      <ArrowUpDown className='h-3 w-3' />
                    </div>
                  </TableHead>
                ))}
                <TableHead>Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow
                  key={order.orderId}
                  className='cursor-pointer hover:bg-gray-50'
                  onClick={() => setPreviewId(order.orderId)}
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(order.orderId)}
                      onCheckedChange={(checked) =>
                        setSelectedIds((prev) =>
                          checked === true
                            ? [...prev, order.orderId]
                            : prev.filter((id) => id !== order.orderId),
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </TableCell>
                  <TableCell className='font-mono text-xs'>
                    {order.orderId}
                  </TableCell>
                  <TableCell className='max-w-30 truncate font-mono text-xs'>
                    {order.userId ?? '—'}
                  </TableCell>
                  <TableCell>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : '—'}
                  </TableCell>
                  <TableCell>
                    {order.finalAmount != null
                      ? `${order.finalAmount.toLocaleString('vi-VN')}₫`
                      : '—'}
                  </TableCell>
                  <TableCell>{order.paymentMethod ?? '—'}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-xl px-2 py-1 text-xs font-medium ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-600'}`}
                    >
                      {STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant='ghost'
                      size='icon'
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewId(order.orderId);
                      }}
                    >
                      <Eye className='h-4 w-4' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className='mt-4 flex justify-center gap-2'>
          <Button
            variant='outline'
            size='sm'
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className='flex items-center text-sm text-gray-500'>
            {page} / {totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <MoveRight className='h-4 w-4' />
          </Button>
        </div>
      )}

      {/* Preview Dialog */}
      {previewId && (
        <RefundPreview
          orderId={previewId}
          open={!!previewId}
          onClose={() => setPreviewId(null)}
          onUpdateStatus={handleUpdateStatus}
          onRefund={handleRefund}
        />
      )}
    </div>
  );
};

export default AdminOrdersRefundsPage;
