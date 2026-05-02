'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Loader2, MoreVertical } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../ui/table';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { toast } from 'sonner';
import {
  listMyOrders,
  getOrder,
  createReturn,
} from '@/features/order/services/order.service';
import type {
  Order,
  OrderDetail,
  OrderItem,
} from '@/features/order/types/order.types';

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-orange-100 text-orange-800',
  RETURNED: 'bg-purple-100 text-purple-800',
};

const RefundsCustomer = () => {
  const [returnOrders, setReturnOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [openNewRequest, setOpenNewRequest] = useState(false);

  // New return form state
  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>(
    {},
  );
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    listMyOrders({ orderType: 'return' })
      .then((res) => setReturnOrders(res.orders ?? []))
      .catch(() => toast.error('Khong the tai danh sach yeu cau hoan tra'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!openNewRequest) return;
    listMyOrders({ status: 'COMPLETED' })
      .then((res) => setCompletedOrders(res.orders ?? []))
      .catch(() => toast.error('Khong the tai danh sach don hang'));
  }, [openNewRequest]);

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
      .catch(() => toast.error('Khong the tai chi tiet don hang'))
      .finally(() => setLoadingDetail(false));
  }, [selectedOrderId]);

  const handleSubmitReturn = async () => {
    if (!selectedOrderId) {
      toast.error('Vui long chon don hang');
      return;
    }
    if (!reason.trim()) {
      toast.error('Vui long nhap ly do hoan tra');
      return;
    }
    const items = Object.entries(itemQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([variantId, quantity]) => ({ variantId, quantity }));
    if (items.length === 0) {
      toast.error('Vui long chon it nhat 1 san pham');
      return;
    }
    const shipAddr = orderDetail?.shipmentAddress;
    if (!shipAddr) {
      toast.error('Khong tim thay dia chi don hang');
      return;
    }

    setSubmitting(true);
    try {
      await createReturn(selectedOrderId, {
        reason: reason.trim(),
        returnOrderItems: items,
        shipmentAddress: shipAddr,
        note: note.trim() || undefined,
      });
      toast.success('Yeu cau hoan tra da duoc gui');
      setOpenNewRequest(false);
      setReason('');
      setNote('');
      setSelectedOrderId('');
      const res = await listMyOrders({ orderType: 'return' });
      setReturnOrders(res.orders ?? []);
    } catch {
      toast.error('Gui yeu cau hoan tra that bai');
    } finally {
      setSubmitting(false);
    }
  };

  const orderItems: OrderItem[] =
    orderDetail?.orderItems ?? orderDetail?.items ?? [];

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div className='space-y-1'>
          <h2 className='text-2xl font-semibold'>Yeu cau hoan tra</h2>
          <p className='text-gray-600'>Quan ly cac yeu cau hoan tra cua ban</p>
        </div>
        <button
          className='bg-primary hover:bg-primary/90 inline-flex h-8 shrink-0 items-center gap-2 rounded px-3 py-1 text-sm text-white'
          onClick={() => {
            setReason('');
            setNote('');
            setSelectedOrderId('');
            setOrderDetail(null);
            setOpenNewRequest(true);
          }}
        >
          <Plus className='h-4 w-4' />
          Yeu cau hoan tra moi
        </button>
      </div>

      {loading ? (
        <div className='flex justify-center py-10'>
          <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
        </div>
      ) : returnOrders.length === 0 ? (
        <p className='py-10 text-center text-gray-500'>
          Chua co yeu cau hoan tra nao.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Ngay tao</TableHead>
              <TableHead>Tong tien</TableHead>
              <TableHead>Trang thai</TableHead>
              <TableHead>Thanh toan</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {returnOrders.map((order) => (
              <TableRow
                key={order.orderId}
                className='cursor-pointer'
                onClick={() => {
                  setSelectedOrder(order);
                  setOpenDetail(true);
                }}
              >
                <TableCell className='font-mono text-sm'>
                  {order.orderId.slice(0, 8)}...
                </TableCell>
                <TableCell className='text-sm text-gray-600'>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('vi-VN')
                    : '-'}
                </TableCell>
                <TableCell>
                  {order.finalAmount != null
                    ? order.finalAmount.toLocaleString('vi-VN') + 'd'
                    : '-'}
                </TableCell>
                <TableCell>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
                  >
                    {order.status}
                  </span>
                </TableCell>
                <TableCell>
                  <span className='text-sm text-gray-600'>
                    {order.paymentStatus ?? '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOrder(order);
                      setOpenDetail(true);
                    }}
                    className='text-gray-500 hover:text-gray-800'
                  >
                    <MoreVertical className='h-4 w-4' />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog
        open={openDetail}
        onOpenChange={setOpenDetail}
      >
        <DialogContent className='max-h-[80vh] w-full overflow-auto sm:max-w-lg'>
          <DialogTitle>Chi tiet yeu cau hoan tra</DialogTitle>
          {selectedOrder ? (
            <div className='space-y-4 text-sm'>
              <div className='flex items-center justify-between'>
                <span className='text-gray-500'>Order ID</span>
                <span className='font-mono font-medium'>
                  {selectedOrder.orderId}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-gray-500'>Ngay tao</span>
                <span>
                  {selectedOrder.createdAt
                    ? new Date(selectedOrder.createdAt).toLocaleDateString(
                        'vi-VN',
                      )
                    : '-'}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-gray-500'>Trang thai</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[selectedOrder.status] ?? 'bg-gray-100 text-gray-700'}`}
                >
                  {selectedOrder.status}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-gray-500'>Tong tien</span>
                <span className='font-semibold'>
                  {selectedOrder.finalAmount?.toLocaleString('vi-VN')}d
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-gray-500'>Thanh toan</span>
                <span>{selectedOrder.paymentStatus ?? '-'}</span>
              </div>
              <div className='mt-4 flex justify-end'>
                <Button
                  variant='outline'
                  onClick={() => setOpenDetail(false)}
                >
                  Dong
                </Button>
              </div>
            </div>
          ) : (
            <DialogDescription>Chon yeu cau de xem chi tiet</DialogDescription>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={openNewRequest}
        onOpenChange={setOpenNewRequest}
      >
        <DialogContent className='max-h-[80vh] w-full overflow-auto sm:max-w-lg'>
          <DialogTitle>Yeu cau hoan tra moi</DialogTitle>
          <DialogDescription>
            Chon don hang da hoan thanh va dien ly do hoan tra.
          </DialogDescription>
          <div className='flex flex-col gap-4'>
            <div>
              <label className='mb-1 block text-sm font-medium'>Don hang</label>
              <Select
                value={selectedOrderId}
                onValueChange={setSelectedOrderId}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Chon don hang...' />
                </SelectTrigger>
                <SelectContent>
                  {completedOrders.map((o) => (
                    <SelectItem
                      key={o.orderId}
                      value={o.orderId}
                    >
                      {o.orderId.slice(0, 8)}... -{' '}
                      {o.createdAt
                        ? new Date(o.createdAt).toLocaleDateString('vi-VN')
                        : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loadingDetail && (
              <div className='flex justify-center py-4'>
                <Loader2 className='h-5 w-5 animate-spin text-gray-400' />
              </div>
            )}

            {orderItems.length > 0 && (
              <div>
                <label className='mb-1 block text-sm font-medium'>
                  San pham can hoan tra
                </label>
                <div className='flex flex-col gap-2'>
                  {orderItems.map((item) => {
                    const key = item.variantId ?? item.orderItemId ?? '';
                    return (
                      <div
                        key={key}
                        className='flex items-center justify-between rounded border p-2 text-sm'
                      >
                        <span>
                          {item.productName ??
                            item.variantName ??
                            item.variantId}
                        </span>
                        <div className='flex items-center gap-2'>
                          <span className='text-gray-500'>
                            Max: {item.quantity}
                          </span>
                          <Input
                            type='number'
                            min={0}
                            max={item.quantity}
                            value={
                              item.variantId
                                ? (itemQuantities[item.variantId] ?? 0)
                                : 0
                            }
                            className='h-7 w-16 text-center'
                            onChange={(e) => {
                              const val = Math.min(
                                Number(e.target.value),
                                item.quantity,
                              );
                              if (item.variantId) {
                                setItemQuantities((prev) => ({
                                  ...prev,
                                  [item.variantId!]: val,
                                }));
                              }
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className='mb-1 block text-sm font-medium'>
                Ly do hoan tra *
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className='w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none'
                placeholder='Nhap ly do hoan tra...'
              />
            </div>

            <div>
              <label className='mb-1 block text-sm font-medium'>
                Ghi chu (tuy chon)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className='w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none'
                placeholder='Them ghi chu...'
              />
            </div>

            <div className='flex justify-end gap-2'>
              <Button
                variant='outline'
                onClick={() => setOpenNewRequest(false)}
                disabled={submitting}
              >
                Huy
              </Button>
              <Button
                onClick={handleSubmitReturn}
                disabled={submitting}
              >
                {submitting && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                Gui yeu cau
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RefundsCustomer;
