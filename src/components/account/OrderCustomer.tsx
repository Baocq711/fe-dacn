'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Package, Loader2, MoreVertical, FilterIcon } from 'lucide-react';
import { toast } from 'sonner';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableHeader,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from '@/components/ui/pagination';

import { listMyOrders } from '@/features/order/services/order.service';
import type { Order } from '@/features/order/types/order.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

type OrderTabValue =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'packing'
  | 'handed_to_carrier'
  | 'delivering'
  | 'completed'
  | 'cancelled'
  | 'returned'
  | 'refunded';

const STATUS_TABS: { label: string; value: OrderTabValue }[] = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Chờ xác nhận', value: 'pending' },
  { label: 'Đã xác nhận', value: 'confirmed' },
  { label: 'Đang đóng gói', value: 'packing' },
  { label: 'Đang giao', value: 'delivering' },
  { label: 'Hoàn thành', value: 'completed' },
  { label: 'Đã hủy', value: 'cancelled' },
  { label: 'Đã hoàn trả', value: 'returned' },
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  packing: 'Đóng gói',
  handed_to_carrier: 'Đã bàn giao',
  delivering: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Đã hoàn trả',
  refunded: 'Đã hoàn tiền',
};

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

const LIMIT = 20;

const OrderCustomer = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = Number(searchParams.get('page') ?? '1');
  const statusParam = (searchParams.get('status') ?? 'all') as OrderTabValue;

  const [activeTab, setActiveTab] = useState<OrderTabValue>(statusParam);
  const [page, setPage] = useState(pageParam);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const updateUrl = useCallback(
    (nextStatus: OrderTabValue, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextStatus !== 'all') params.set('status', nextStatus);
      if (nextPage > 1) params.set('page', String(nextPage));
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  const fetchOrders = useCallback(async (status: OrderTabValue, pg: number) => {
    setLoading(true);
    try {
      const res = await listMyOrders({
        page: pg,
        limit: LIMIT,
        ...(status !== 'all'
          ? { status: status as Exclude<OrderTabValue, 'all'> }
          : {}),
      });
      setOrders(res.orders ?? []);
      setPagination(res.pagination ?? null);
    } catch {
      toast.error('Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  }, []);

  // sync URL → state when back/forward
  useEffect(() => {
    setActiveTab(statusParam);
    setPage(pageParam);
  }, [statusParam, pageParam]);

  // fetch when tab/page changes
  useEffect(() => {
    fetchOrders(activeTab, page);
  }, [activeTab, page, fetchOrders]);

  const handleTabChange = (tab: OrderTabValue) => {
    setActiveTab(tab);
    setPage(1);
    updateUrl(tab, 1);
  };

  const handlePageChange = (next: number) => {
    setPage(next);
    updateUrl(activeTab, next);
  };

  return (
    <div className='ml-4 rounded-lg bg-white p-4 shadow-md'>
      <div className='mb-4'>
        <h1 className='text-2xl font-bold'>Đơn hàng của tôi</h1>
        <p className='text-gray-600'>Quản lý và theo dõi các đơn hàng.</p>
      </div>

      {/* Status tabs — desktop */}
      <div className='mb-4 hidden flex-wrap gap-2 border-b pb-3 md:flex'>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab.value
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            onClick={() => handleTabChange(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Status tabs — mobile dropdown */}
      <div className='mb-4 md:hidden'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='outline'
              size='sm'
              className='inline-flex items-center gap-2'
            >
              <FilterIcon className='h-4 w-4' />
              <span>
                {STATUS_TABS.find((t) => t.value === activeTab)?.label}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align='start'
            className='w-52'
          >
            {STATUS_TABS.map((tab) => (
              <DropdownMenuItem
                key={tab.value}
                onClick={() => handleTabChange(tab.value)}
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

      {/* Loading skeleton */}
      {loading ? (
        <div className='flex items-center justify-center py-16'>
          <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
        </div>
      ) : orders.length === 0 ? (
        <div className='py-12 text-center'>
          <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-gray-500'>Không có đơn hàng nào.</p>
        </div>
      ) : (
        <>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn hàng</TableHead>
                  <TableHead>Ngày đặt</TableHead>
                  <TableHead>Loại đơn</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <OrderRow
                    key={order.orderId}
                    order={order}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className='mt-4 flex justify-center'>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => handlePageChange(Math.max(1, page - 1))}
                      aria-disabled={page <= 1}
                      className={
                        page <= 1
                          ? 'pointer-events-none opacity-50'
                          : 'cursor-pointer'
                      }
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <span className='px-4 py-2 text-sm'>
                      Trang {page} / {pagination.totalPages}
                    </span>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        handlePageChange(
                          Math.min(pagination.totalPages, page + 1),
                        )
                      }
                      aria-disabled={page >= pagination.totalPages}
                      className={
                        page >= pagination.totalPages
                          ? 'pointer-events-none opacity-50'
                          : 'cursor-pointer'
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface OrderRowProps {
  order: Order;
}

const OrderRow = ({ order }: OrderRowProps) => {
  return (
    <TableRow className='hover:bg-gray-50'>
      <TableCell>
        <Link
          href={`/account/orders/${order.orderId}`}
          className='font-mono text-sm text-orange-500 hover:underline'
        >
          {order.orderId}
        </Link>
      </TableCell>
      <TableCell className='text-sm whitespace-nowrap text-gray-600'>
        {order.createdAt
          ? new Date(order.createdAt).toLocaleDateString('vi-VN')
          : '—'}
      </TableCell>
      <TableCell className='text-sm text-gray-600'>
        {order.orderType ?? '—'}
      </TableCell>
      <TableCell className='text-sm font-medium whitespace-nowrap'>
        {order.finalAmount != null
          ? order.finalAmount.toLocaleString('vi-VN') + ' ₫'
          : '—'}
      </TableCell>
      <TableCell>
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
        >
          {STATUS_LABELS[order.status] ?? order.status}
        </span>
      </TableCell>
      <TableCell>
        <OrderActions order={order} />
      </TableCell>
    </TableRow>
  );
};

const OrderActions = ({ order }: { order: Order }) => {
  const router = useRouter();

  return (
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
          <Link href={`/order/tracking?code=${order.orderId}`}>
            Theo dõi đơn hàng
          </Link>
        </DropdownMenuItem>
        {order.status === 'completed' && (
          <DropdownMenuItem
            onClick={() =>
              router.push(`/account/refunds?orderId=${order.orderId}`)
            }
          >
            Yêu cầu hoàn trả
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default OrderCustomer;
