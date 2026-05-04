'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, Loader2, MoreVertical, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  listMyOrders,
  getOrder,
} from '@/features/order/services/order.service';
import { createReturnAction } from '@/features/order/actions/create-return.action';
import type {
  Order,
  OrderDetail,
  OrderItem,
} from '@/features/order/types/order.types';

const RETURN_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-orange-100 text-orange-800',
  RETURNED: 'bg-purple-100 text-purple-800',
  CANCELLED: 'bg-gray-100 text-gray-700',
};

const RETURN_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xử lý',
  CONFIRMED: 'Đã xác nhận',
  COMPLETED: 'Hoàn thành',
  REJECTED: 'Bị từ chối',
  REFUNDED: 'Đã hoàn tiền',
  RETURNED: 'Đã hoàn trả',
  CANCELLED: 'Đã hủy',
};

const RefundsCustomer = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const preselectedOrderId = searchParams.get('orderId') ?? '';

  const [activeTab, setActiveTab] = useState<string>(
    preselectedOrderId ? 'create' : 'list',
  );

  // --- List tab state ---
  const [returnOrders, setReturnOrders] = useState<Order[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedReturn, setSelectedReturn] = useState<Order | null>(null);
  const [openDetail, setOpenDetail] = useState(false);

  // --- Create tab state ---
  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [loadingCompleted, setLoadingCompleted] = useState(false);
  const [selectedOrderId, setSelectedOrderId] =
    useState<string>(preselectedOrderId);
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>(
    {},
  );
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch return orders
  const fetchReturnOrders = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await listMyOrders({ orderType: 'RETURN' });
      setReturnOrders(res.orders ?? []);
    } catch {
      toast.error('Không thể tải danh sách yêu cầu hoàn trả');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchReturnOrders();
  }, [fetchReturnOrders]);

  // Fetch completed orders when Create tab is active
  useEffect(() => {
    if (activeTab !== 'create') return;
    setLoadingCompleted(true);
    listMyOrders({ status: 'COMPLETED' })
      .then((res) => setCompletedOrders(res.orders ?? []))
      .catch(() => toast.error('Không thể tải danh sách đơn hàng'))
      .finally(() => setLoadingCompleted(false));
  }, [activeTab]);

  // Fetch order detail when an order is selected
  useEffect(() => {
    if (!selectedOrderId) {
      setOrderDetail(null);
      setItemQuantities({});
      return;
    }
    setLoadingDetail(true);
    getOrder(selectedOrderId)
      .then((detail) => {
        setOrderDetail(detail);
        const initial: Record<string, number> = {};
        const items = detail?.orderItems ?? detail?.items ?? [];
        items.forEach((item) => {
          if (item.variantId) initial[item.variantId] = 0;
        });
        setItemQuantities(initial);
      })
      .catch(() => toast.error('Không thể tải chi tiết đơn hàng'))
      .finally(() => setLoadingDetail(false));
  }, [selectedOrderId]);

  const resetCreateForm = () => {
    setSelectedOrderId('');
    setOrderDetail(null);
    setItemQuantities({});
    setReason('');
    setNote('');
    // remove ?orderId from URL
    router.replace('/account/refunds', { scroll: false });
  };

  const handleSubmitReturn = async () => {
    if (!selectedOrderId) {
      toast.error('Vui lòng chọn đơn hàng');
      return;
    }
    if (!reason.trim()) {
      toast.error('Vui lòng nhập lý do hoàn trả');
      return;
    }

    const items = Object.entries(itemQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([variantId, quantity]) => ({ variantId, quantity }));

    if (items.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 sản phẩm cần hoàn trả');
      return;
    }

    const shipAddr = orderDetail?.shipmentAddress;
    if (!shipAddr) {
      toast.error('Không tìm thấy địa chỉ đơn hàng');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createReturnAction({
        parentOrderId: selectedOrderId,
        reason: reason.trim(),
        note: note.trim() || undefined,
        returnOrderItems: items,
        shipmentAddress: shipAddr,
      });

      if (!result.ok) {
        toast.error(result.message || 'Gửi yêu cầu hoàn trả thất bại');
        return;
      }

      toast.success(result.message);
      resetCreateForm();
      setActiveTab('list');
      fetchReturnOrders();
    } catch {
      toast.error('Gửi yêu cầu hoàn trả thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const orderItems: OrderItem[] =
    orderDetail?.orderItems ?? orderDetail?.items ?? [];

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-2xl font-semibold'>Yêu cầu hoàn trả</h2>
        <p className='text-gray-600'>Quản lý các yêu cầu hoàn trả của bạn.</p>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
        <aside className='lg:col-span-3'>
          <div className='space-y-2'>
            <Button
              onClick={() => setActiveTab('list')}
              className={`w-full rounded-md px-3 py-2 text-left ${
                activeTab === 'list'
                  ? 'bg-[#ff786cff] text-white'
                  : 'border bg-white'
              }`}
            >
              Yêu cầu của tôi
            </Button>
            <Button
              onClick={() => setActiveTab('create')}
              className={`inline-flex w-full items-center gap-2 rounded-md px-3 py-2 text-left ${
                activeTab === 'create'
                  ? 'bg-[#ff786cff] text-white'
                  : 'border-gray bg-white text-gray-700'
              }`}
            >
              <Plus className='h-4 w-4' />
              Tạo yêu cầu mới
            </Button>
          </div>
        </aside>

        <section className='lg:col-span-9'>
          {activeTab === 'list' ? (
            loadingList ? (
              <div className='flex justify-center py-10'>
                <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
              </div>
            ) : returnOrders.length === 0 ? (
              <div className='py-12 text-center'>
                <RotateCcw className='mx-auto mb-3 h-12 w-12 text-gray-300' />
                <p className='text-gray-500'>Chưa có yêu cầu hoàn trả nào.</p>
                <Button
                  variant='outline'
                  className='mt-4'
                  onClick={() => setActiveTab('create')}
                >
                  Tạo yêu cầu đầu tiên
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đơn hàng</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    <TableHead>Tổng tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thanh toán</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {returnOrders.map((order) => (
                    <TableRow
                      key={order.orderId}
                      className='cursor-pointer hover:bg-gray-50'
                      onClick={() => {
                        setSelectedReturn(order);
                        setOpenDetail(true);
                      }}
                    >
                      <TableCell className='font-mono text-sm text-orange-500'>
                        {order.orderId}
                      </TableCell>
                      <TableCell className='text-sm text-gray-600'>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              'vi-VN',
                            )
                          : '—'}
                      </TableCell>
                      <TableCell className='text-sm font-medium'>
                        {order.finalAmount != null
                          ? order.finalAmount.toLocaleString('vi-VN') + ' ₫'
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${RETURN_STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
                        >
                          {RETURN_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                      </TableCell>
                      <TableCell className='text-sm text-gray-600'>
                        {order.paymentStatus ?? '—'}
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedReturn(order);
                            setOpenDetail(true);
                          }}
                          className='rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                          aria-label='Xem chi tiết'
                        >
                          <MoreVertical className='h-4 w-4' />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : (
            <div className='mx-auto max-w-xl space-y-5 py-2'>
              {/* Order selection */}
              <div>
                <label className='mb-1 block text-sm font-medium'>
                  Chọn đơn hàng đã hoàn thành{' '}
                  <span className='text-red-500'>*</span>
                </label>
                {loadingCompleted ? (
                  <div className='flex items-center gap-2 text-sm text-gray-500'>
                    <Loader2 className='h-4 w-4 animate-spin' />
                    Đang tải...
                  </div>
                ) : completedOrders.length === 0 ? (
                  <p className='text-sm text-gray-500'>
                    Không có đơn hàng nào đủ điều kiện hoàn trả.
                  </p>
                ) : (
                  <Select
                    value={selectedOrderId}
                    onValueChange={setSelectedOrderId}
                  >
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Chọn đơn hàng...' />
                    </SelectTrigger>
                    <SelectContent>
                      {completedOrders.map((o) => (
                        <SelectItem
                          key={o.orderId}
                          value={o.orderId}
                        >
                          {o.orderId} —{' '}
                          {o.createdAt
                            ? new Date(o.createdAt).toLocaleDateString('vi-VN')
                            : ''}
                          {o.finalAmount != null
                            ? ` — ${o.finalAmount.toLocaleString('vi-VN')} ₫`
                            : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Items selection */}
              {loadingDetail && (
                <div className='flex justify-center py-4'>
                  <Loader2 className='h-5 w-5 animate-spin text-gray-400' />
                </div>
              )}

              {!loadingDetail && orderItems.length > 0 && (
                <div>
                  <label className='mb-1 block text-sm font-medium'>
                    Sản phẩm cần hoàn trả{' '}
                    <span className='text-red-500'>*</span>
                  </label>
                  <div className='flex flex-col gap-2'>
                    {orderItems.map((item) => {
                      const key = item.variantId ?? item.orderItemId ?? '';
                      const currentQty = item.variantId
                        ? (itemQuantities[item.variantId] ?? 0)
                        : 0;
                      return (
                        <div
                          key={key}
                          className='flex items-center justify-between rounded border p-3 text-sm'
                        >
                          <div>
                            <p className='font-medium'>
                              {item.productName ??
                                item.variantName ??
                                item.sku ??
                                '—'}
                            </p>
                            {item.variantName && item.productName && (
                              <p className='text-xs text-gray-500'>
                                {item.variantName}
                              </p>
                            )}
                          </div>
                          <div className='flex items-center gap-3'>
                            <span className='text-xs text-gray-500'>
                              Đã mua: {item.quantity}
                            </span>
                            <Input
                              type='number'
                              min={0}
                              max={item.quantity}
                              value={currentQty}
                              className='h-8 w-16 text-center'
                              onChange={(e) => {
                                if (!item.variantId) return;
                                const val = Math.max(
                                  0,
                                  Math.min(
                                    Number(e.target.value),
                                    item.quantity,
                                  ),
                                );
                                setItemQuantities((prev) => ({
                                  ...prev,
                                  [item.variantId!]: val,
                                }));
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className='mb-1 block text-sm font-medium'>
                  Lý do hoàn trả <span className='text-red-500'>*</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  maxLength={500}
                  className='w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none'
                  placeholder='Nhập lý do hoàn trả...'
                />
                <p className='mt-0.5 text-right text-xs text-gray-400'>
                  {reason.length}/500
                </p>
              </div>

              {/* Note */}
              <div>
                <label className='mb-1 block text-sm font-medium'>
                  Ghi chú thêm (tuỳ chọn)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  maxLength={500}
                  className='w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none'
                  placeholder='Thêm ghi chú...'
                />
              </div>

              {/* Actions */}
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={resetCreateForm}
                  disabled={submitting}
                >
                  Đặt lại
                </Button>
                <Button
                  onClick={handleSubmitReturn}
                  disabled={submitting || !selectedOrderId}
                >
                  {submitting && (
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  )}
                  Gửi yêu cầu
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Detail dialog */}
      <Dialog
        open={openDetail}
        onOpenChange={setOpenDetail}
      >
        <DialogContent className='max-h-[80vh] w-full overflow-auto sm:max-w-lg'>
          <DialogTitle>Chi tiết yêu cầu hoàn trả</DialogTitle>
          {selectedReturn ? (
            <div className='space-y-3 text-sm'>
              <Row label='Mã đơn hàng'>
                <span className='font-mono text-orange-500'>
                  {selectedReturn.orderId}
                </span>
              </Row>
              <Row label='Ngày tạo'>
                {selectedReturn.createdAt
                  ? new Date(selectedReturn.createdAt).toLocaleDateString(
                      'vi-VN',
                    )
                  : '—'}
              </Row>
              <Row label='Trạng thái'>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${RETURN_STATUS_COLORS[selectedReturn.status] ?? 'bg-gray-100 text-gray-700'}`}
                >
                  {RETURN_STATUS_LABELS[selectedReturn.status] ??
                    selectedReturn.status}
                </span>
              </Row>
              <Row label='Tổng tiền'>
                {selectedReturn.finalAmount != null
                  ? selectedReturn.finalAmount.toLocaleString('vi-VN') + ' ₫'
                  : '—'}
              </Row>
              <Row label='Thanh toán'>
                {selectedReturn.paymentStatus ?? '—'}
              </Row>
              <div className='mt-4 flex justify-end'>
                <Button
                  variant='outline'
                  onClick={() => setOpenDetail(false)}
                >
                  Đóng
                </Button>
              </div>
            </div>
          ) : (
            <DialogDescription>Chọn yêu cầu để xem chi tiết</DialogDescription>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Row = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className='flex items-center justify-between border-b pb-2'>
    <span className='text-gray-500'>{label}</span>
    <span className='font-medium'>{children}</span>
  </div>
);

export default RefundsCustomer;
