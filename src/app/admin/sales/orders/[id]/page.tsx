'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Loader2,
  MapPin,
  Package,
  CreditCard,
  Truck,
  User,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { getManagementOrder } from '@/features/order/services/order.service';
import { getPaymentByOrderId } from '@/features/payment/services/payment.service';
import { getShipmentByOrderId } from '@/features/shipment/services/shipment.service';
import { updateOrderStatusAction } from '@/features/order/actions/update-order-status.action';
import { updateShipmentTrackingAction } from '@/features/order/actions/update-shipment-tracking.action';
import { markPaymentPaidAction } from '@/features/order/actions/mark-payment-paid.action';
import type { OrderDetail } from '@/features/order/types/order.types';
import type { Payment } from '@/features/payment/types/payment.types';
import type { Shipment } from '@/features/shipment/types/shipment.types';

// ─── status config ───────────────────────────────────────────────────────────
const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đóng gói',
  delivering: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Hoàn trả',
  refunded: 'Đã hoàn tiền',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packing: 'bg-purple-100 text-purple-800',
  delivering: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-700',
  returned: 'bg-red-100 text-red-800',
  refunded: 'bg-orange-100 text-orange-800',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thất bại',
  refunded: 'Đã hoàn tiền',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: 'COD',
  bank_transfer: 'Chuyển khoản',
  credit_card: 'Thẻ tín dụng',
  e_wallet: 'Ví điện tử',
  vnpay: 'VNPay',
};

// Status transitions allowed for admin
const NEXT_STATUS: Record<
  string,
  {
    status: string;
    label: string;
    variant: 'default' | 'destructive' | 'outline';
  }[]
> = {
  pending: [
    { status: 'confirmed', label: 'Xác nhận đơn', variant: 'default' },
    { status: 'cancelled', label: 'Hủy đơn', variant: 'destructive' },
  ],
  confirmed: [
    { status: 'packing', label: 'Bắt đầu đóng gói', variant: 'default' },
    { status: 'cancelled', label: 'Hủy đơn', variant: 'destructive' },
  ],
  packing: [
    { status: 'delivering', label: 'Giao cho vận chuyển', variant: 'default' },
  ],
  delivering: [
    { status: 'completed', label: 'Đánh dấu đã giao', variant: 'default' },
  ],
  returned: [
    { status: 'refunded', label: 'Chấp nhận hoàn trả', variant: 'default' },
  ],
};

// ─── page component ──────────────────────────────────────────────────────────
const AdminOrderDetailsPage = () => {
  const params = useParams();
  const orderId = params?.id as string | undefined;

  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);

  // status transition UI
  const [pendingStatus, setPendingStatus] = useState<{
    status: string;
    label: string;
  } | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // tracking update
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [savingTracking, setSavingTracking] = useState(false);

  // payment
  const [savingPayment, setSavingPayment] = useState(false);

  const fetchData = async (id: string) => {
    setLoading(true);
    const [od, pm, sh] = await Promise.all([
      getManagementOrder(id),
      getPaymentByOrderId(id),
      getShipmentByOrderId(id),
    ]);
    setOrderDetail(od);
    setPayment(pm);
    setShipment(sh);
    if (sh) {
      setCarrier(sh.carrier ?? '');
      setTrackingNumber(sh.trackingNumber ?? '');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (orderId) void fetchData(orderId);
  }, [orderId]);

  const order = orderDetail?.order ?? null;
  const items = orderDetail?.orderItems ?? [];
  const address = order?.shipmentAddress ?? null;

  // ── handlers ─────────────────────────────────────────────────────────────
  const handleStatusChange = async () => {
    if (!order?.orderId || !pendingStatus) return;
    setSavingStatus(true);
    const reason =
      pendingStatus.status === 'cancelled' ? cancelReason : undefined;
    const result = await updateOrderStatusAction(
      order.orderId,
      pendingStatus.status,
      reason,
    );
    setSavingStatus(false);
    setPendingStatus(null);
    setCancelReason('');
    if (result.ok) {
      toast.success(result.message);
      void fetchData(order.orderId);
    } else {
      toast.error(result.message);
    }
  };

  const handleUpdateTracking = async () => {
    if (!shipment?.shipmentId) return;
    setSavingTracking(true);
    const result = await updateShipmentTrackingAction(
      shipment.shipmentId,
      carrier,
      trackingNumber,
    );
    setSavingTracking(false);
    if (result.ok) {
      toast.success(result.message);
      setShipment(result.data ?? shipment);
    } else {
      toast.error(result.message);
    }
  };

  const handleMarkPaid = async () => {
    if (!payment?.paymentId) return;
    setSavingPayment(true);
    const result = await markPaymentPaidAction(payment.paymentId);
    setSavingPayment(false);
    if (result.ok) {
      toast.success(result.message);
      setPayment(result.data ?? payment);
    } else {
      toast.error(result.message);
    }
  };

  // ── loading / not-found ───────────────────────────────────────────────────
  if (loading) {
    return (
      <div className='mt-6 flex min-h-[50vh] items-center justify-center rounded-lg bg-white shadow'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  if (!order) {
    return (
      <div className='mt-6 rounded-lg bg-white p-8 text-center shadow'>
        <p className='text-gray-500'>Không tìm thấy đơn hàng.</p>
        <Button
          asChild
          variant='outline'
          className='mt-4'
        >
          <Link href='/admin/sales/orders'>
            <ArrowLeft className='mr-1.5 h-4 w-4' />
            Quay lại danh sách
          </Link>
        </Button>
      </div>
    );
  }

  const shortId = order.orderId.slice(0, 12);
  const transitions = NEXT_STATUS[order.status] ?? [];

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div className='mt-6 space-y-6 bg-white border mt-8 rounded-xl p-6 shadow'>
      {/* Header */}
      <div className=' px-1 py-4 '>
        <Breadcrumb className='mb-3'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/dashboard'>Admin</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/sales/orders'>
                Đơn hàng
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className='font-semibold'>
                {shortId}…
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='text-xl font-bold text-gray-900'>
              Đơn hàng #{shortId}…
            </h1>
            <p className='mt-0.5 text-sm text-gray-500'>
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString('vi-VN')
                : '—'}
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
            >
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
            {transitions.map((t) => (
              <Button
                key={t.status}
                size='sm'
                variant={t.variant}
                onClick={() => setPendingStatus(t)}
              >
                {t.status === 'completed' ? (
                  <CheckCircle2 className='mr-1.5 h-4 w-4' />
                ) : t.status === 'cancelled' || t.status === 'refunded' ? (
                  <XCircle className='mr-1.5 h-4 w-4' />
                ) : (
                  <RefreshCw className='mr-1.5 h-4 w-4' />
                )}
                {t.label}
              </Button>
            ))}
            <Button
              asChild
              size='sm'
              variant='outline'
            >
              <Link href='/admin/sales/orders'>
                <ArrowLeft className='mr-1.5 h-4 w-4' />
                Quay lại
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className='grid grid-cols-1 gap-6 xl:grid-cols-12'>
        {/* Left: items + totals */}
        <div className='space-y-6 xl:col-span-8'>
          {/* Order items */}
          <div className='rounded-xl bg-white shadow'>
            <div className='border-b border-gray-100 px-6 py-4'>
              <h2 className='flex items-center gap-2 text-base font-semibold text-gray-900'>
                <Package className='h-4 w-4 text-gray-500' />
                Sản phẩm ({items.length})
              </h2>
            </div>
            <div className='px-6 py-4 overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-12' />
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead className='text-right'>Đơn giá</TableHead>
                    <TableHead className='text-right'>SL</TableHead>
                    <TableHead className='text-right'>Thành tiền</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className='py-8 text-center text-sm text-gray-400'
                      >
                        Không có sản phẩm
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((item, i) => (
                      <TableRow key={item.orderItemId ?? i}>
                        <TableCell>
                          {item.images?.[0] ? (
                            <Image
                              src={item.images[0]}
                              alt={item.productName ?? ''}
                              width={48}
                              height={48}
                              className='rounded-md object-cover'
                            />
                          ) : (
                            <div className='h-12 w-12 rounded-md bg-gray-100' />
                          )}
                        </TableCell>
                        <TableCell>
                          <p className='font-medium text-gray-900'>
                            {item.productName ?? '—'}
                          </p>
                          <p className='text-xs text-gray-500'>
                            {item.sku ?? ''}
                          </p>
                        </TableCell>
                        <TableCell className='text-right text-sm'>
                          {item.finalPrice != null
                            ? item.finalPrice.toLocaleString('vi-VN') + ' ₫'
                            : '—'}
                        </TableCell>
                        <TableCell className='text-right text-sm'>
                          {item.quantity}
                        </TableCell>
                        <TableCell className='text-right text-sm font-semibold'>
                          {item.finalPrice != null
                            ? (item.finalPrice * item.quantity).toLocaleString(
                                'vi-VN',
                              ) + ' ₫'
                            : '—'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {/* Totals */}
            <div className='border-t border-gray-100 px-6 py-4'>
              <div className='ml-auto max-w-xs space-y-2 text-sm'>
                <div className='flex justify-between text-gray-600'>
                  <span>Tổng tiền hàng</span>
                  <span>
                    {order.totalProductsPrice != null
                      ? order.totalProductsPrice.toLocaleString('vi-VN') + ' ₫'
                      : '—'}
                  </span>
                </div>
                <div className='flex justify-between text-gray-600'>
                  <span>Phí vận chuyển</span>
                  <span>
                    {order.shipmentFee != null
                      ? order.shipmentFee.toLocaleString('vi-VN') + ' ₫'
                      : '—'}
                  </span>
                </div>
                {(order.voucherDiscount ?? 0) > 0 && (
                  <div className='flex justify-between text-green-600'>
                    <span>Giảm voucher</span>
                    <span>
                      -{order.voucherDiscount!.toLocaleString('vi-VN')} ₫
                    </span>
                  </div>
                )}
                {(order.pointDiscount ?? 0) > 0 && (
                  <div className='flex justify-between text-green-600'>
                    <span>Giảm điểm</span>
                    <span>
                      -{order.pointDiscount!.toLocaleString('vi-VN')} ₫
                    </span>
                  </div>
                )}
                <div className='flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900'>
                  <span>Tổng cộng</span>
                  <span>
                    {order.finalAmount != null
                      ? order.finalAmount.toLocaleString('vi-VN') + ' ₫'
                      : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Shipment tracking update */}
          {shipment && (
            <div className='rounded-xl bg-white px-6 py-4 shadow'>
              <h2 className='mb-4 flex items-center gap-2 text-base font-semibold text-gray-900'>
                <Truck className='h-4 w-4 text-gray-500' />
                Cập nhật vận chuyển
              </h2>
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                <div className='space-y-1'>
                  <Label htmlFor='carrier'>Đơn vị vận chuyển</Label>
                  <Input
                    id='carrier'
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder='VD: GHN, GHTK, ViettelPost'
                  />
                </div>
                <div className='space-y-1'>
                  <Label htmlFor='trackingNumber'>Mã vận đơn</Label>
                  <Input
                    id='trackingNumber'
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder='VD: GHN123456789'
                  />
                </div>
              </div>
              <Button
                className='mt-4'
                size='sm'
                onClick={handleUpdateTracking}
                disabled={savingTracking || !carrier || !trackingNumber}
              >
                {savingTracking && (
                  <Loader2 className='mr-1.5 h-4 w-4 animate-spin' />
                )}
                Lưu thông tin vận chuyển
              </Button>
            </div>
          )}
        </div>

        {/* Right: info panels */}
        <div className='space-y-6 xl:col-span-4'>
          {/* Customer */}
          <div className='rounded-xl bg-white px-6 py-4 shadow'>
            <h2 className='mb-3 flex items-center gap-2 text-base font-semibold text-gray-900'>
              <User className='h-4 w-4 text-gray-500' />
              Khách hàng
            </h2>
            <div className='space-y-1.5 text-sm text-gray-600'>
              <p>
                <span className='font-medium text-gray-800'>User ID:</span>{' '}
                <span className='font-mono text-xs'>{order.userId ?? '—'}</span>
              </p>
              <p>
                <span className='font-medium text-gray-800'>Thanh toán:</span>{' '}
                {PAYMENT_METHOD_LABELS[order.paymentMethod ?? ''] ??
                  order.paymentMethod ??
                  '—'}
              </p>
              {order.note && (
                <p>
                  <span className='font-medium text-gray-800'>Ghi chú:</span>{' '}
                  {order.note}
                </p>
              )}
            </div>
          </div>

          {/* Address */}
          {address && (
            <div className='rounded-xl bg-white px-6 py-4 shadow'>
              <h2 className='mb-3 flex items-center gap-2 text-base font-semibold text-gray-900'>
                <MapPin className='h-4 w-4 text-gray-500' />
                Địa chỉ giao hàng
              </h2>
              <div className='space-y-1 text-sm text-gray-600'>
                <p className='font-semibold text-gray-800'>{address.name}</p>
                <p>{address.phone}</p>
                <p>{address.detail}</p>
                <p>
                  {[
                    address.wardCode,
                    address.districtCode,
                    address.provinceCode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            </div>
          )}

          {/* Payment */}
          {payment && (
            <div className='rounded-xl bg-white px-6 py-4 shadow'>
              <h2 className='mb-3 flex items-center gap-2 text-base font-semibold text-gray-900'>
                <CreditCard className='h-4 w-4 text-gray-500' />
                Thanh toán
              </h2>
              <div className='space-y-1.5 text-sm text-gray-600'>
                <div className='flex justify-between'>
                  <span className='font-medium text-gray-800'>Phương thức</span>
                  <span>
                    {PAYMENT_METHOD_LABELS[payment.paymentMethod] ??
                      payment.paymentMethod}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='font-medium text-gray-800'>Trạng thái</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      payment.status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : payment.status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='font-medium text-gray-800'>Số tiền</span>
                  <span className='font-semibold'>
                    {payment.amount.toLocaleString('vi-VN')} ₫
                  </span>
                </div>
                {payment.paidAt && (
                  <div className='flex justify-between'>
                    <span className='font-medium text-gray-800'>
                      Ngày thanh toán
                    </span>
                    <span>
                      {new Date(payment.paidAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                )}
              </div>
              {payment.status === 'pending' && (
                <Button
                  size='sm'
                  variant='outline'
                  className='mt-3 w-full'
                  onClick={handleMarkPaid}
                  disabled={savingPayment}
                >
                  {savingPayment && (
                    <Loader2 className='mr-1.5 h-4 w-4 animate-spin' />
                  )}
                  Đánh dấu đã thanh toán
                </Button>
              )}
            </div>
          )}

          {/* Shipment status */}
          {shipment && (
            <div className='rounded-xl bg-white px-6 py-4 shadow'>
              <h2 className='mb-3 flex items-center gap-2 text-base font-semibold text-gray-900'>
                <Truck className='h-4 w-4 text-gray-500' />
                Vận chuyển
              </h2>
              <div className='space-y-1.5 text-sm text-gray-600'>
                <div className='flex justify-between'>
                  <span className='font-medium text-gray-800'>Trạng thái</span>
                  <span>{shipment.status}</span>
                </div>
                {shipment.carrier && (
                  <div className='flex justify-between'>
                    <span className='font-medium text-gray-800'>Đơn vị</span>
                    <span>{shipment.carrier}</span>
                  </div>
                )}
                {shipment.trackingNumber && (
                  <div className='flex justify-between'>
                    <span className='font-medium text-gray-800'>
                      Mã vận đơn
                    </span>
                    <span className='font-mono text-xs'>
                      {shipment.trackingNumber}
                    </span>
                  </div>
                )}
                {shipment.shippedAt && (
                  <div className='flex justify-between'>
                    <span className='font-medium text-gray-800'>Đã giao đi</span>
                    <span>
                      {new Date(shipment.shippedAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                )}
                {shipment.deliveredAt && (
                  <div className='flex justify-between'>
                    <span className='font-medium text-gray-800'>Ngày giao</span>
                    <span>
                      {new Date(shipment.deliveredAt).toLocaleDateString(
                        'vi-VN',
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status change confirmation dialog */}
      <AlertDialog
        open={!!pendingStatus}
        onOpenChange={(open) => {
          if (!open) {
            setPendingStatus(null);
            setCancelReason('');
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Xác nhận: {pendingStatus?.label}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Bạn sắp chuyển đơn hàng sang trạng thái &ldquo;
              {STATUS_LABELS[pendingStatus?.status ?? ''] ??
                pendingStatus?.status}
              &rdquo;. Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pendingStatus?.status === 'cancelled' && (
            <div className='space-y-1 px-1'>
              <Label htmlFor='cancelReason'>Lý do hủy (tùy chọn)</Label>
              <Input
                id='cancelReason'
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder='Nhập lý do hủy đơn...'
              />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={savingStatus}>
              Hủy bỏ
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStatusChange}
              disabled={savingStatus}
            >
              {savingStatus && (
                <Loader2 className='mr-1.5 h-4 w-4 animate-spin' />
              )}
              Xác nhận
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminOrderDetailsPage;
