'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import {
  Coins,
  History,
  Loader2,
  Search,
  Settings,
  TrendingDown,
  TrendingUp,
  User,
} from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { adjustPointsAction } from '@/features/loyalty/actions/adjust-points.action';
import { lookupUserLoyalty } from '@/features/loyalty/services/loyalty.service';
import { createInitialActionState } from '@/lib/actions/safe-action';
import type {
  PointHistoryResponse,
  PointTransaction,
  PointsBalance,
} from '@/features/loyalty/types/loyalty.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
  earn: 'Tích điểm',
  redeem: 'Đổi điểm',
  refund: 'Hoàn điểm',
  adjust: 'Điều chỉnh',
};

const TYPE_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  earn: 'default',
  redeem: 'destructive',
  refund: 'secondary',
  adjust: 'outline',
};

// ─── Tab 1 — Tra cứu điểm ────────────────────────────────────────────────────

function LookupTab() {
  const [userId, setUserId] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState<PointsBalance | null>(null);
  const [history, setHistory] = useState<PointHistoryResponse | null>(null);
  const [page, setPage] = useState(1);

  const handleSearch = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setLoading(true);
    setUserId(trimmed);
    setPage(1);
    try {
      const data = await lookupUserLoyalty(trimmed);
      setBalance(data.balance);
      setHistory(data.history);
    } catch {
      toast.error('Không tìm thấy người dùng hoặc lỗi kết nối');
      setBalance(null);
      setHistory(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (newPage: number) => {
    if (!userId) return;
    setLoading(true);
    setPage(newPage);
    try {
      const { getPointHistory } =
        await import('@/features/loyalty/services/loyalty.service');
      const hist = await getPointHistory(userId, {
        page: newPage,
        perPage: 20,
      });
      setHistory(hist);
    } catch {
      toast.error('Không thể tải trang tiếp theo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='space-y-4'>
      {/* Search bar */}
      <div className='flex gap-2'>
        <div className='relative flex-1'>
          <User className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
          <Input
            className='pl-9'
            placeholder='Nhập User ID để tra cứu...'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <Button
          onClick={handleSearch}
          disabled={loading || !input.trim()}
        >
          {loading ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Search className='h-4 w-4' />
          )}
          <span className='ml-2'>Tra cứu</span>
        </Button>
      </div>

      {/* Balance card */}
      {balance !== null && (
        <div className='flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4'>
          <Coins className='h-8 w-8 text-emerald-500' />
          <div>
            <p className='text-sm text-emerald-700'>Số dư điểm hiện tại</p>
            <p className='text-2xl font-bold text-emerald-800'>
              {balance.points.toLocaleString('vi-VN')} điểm
            </p>
          </div>
        </div>
      )}

      {/* History table */}
      {history !== null && (
        <>
          <div className='overflow-x-auto rounded-xl border border-gray-200'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loại</TableHead>
                  <TableHead className='text-right'>Điểm</TableHead>
                  <TableHead className='text-right'>Số dư sau</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Thời gian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.transactions.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className='py-8 text-center text-sm text-gray-400'
                    >
                      Chưa có giao dịch điểm nào.
                    </TableCell>
                  </TableRow>
                ) : (
                  history.transactions.map((tx: PointTransaction) => (
                    <TableRow key={tx.pointTransactionId}>
                      <TableCell>
                        <Badge variant={TYPE_VARIANTS[tx.type] ?? 'secondary'}>
                          {TYPE_LABELS[tx.type] ?? tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right'>
                        <span
                          className={
                            tx.points >= 0
                              ? 'flex items-center justify-end gap-1 font-semibold text-emerald-600'
                              : 'flex items-center justify-end gap-1 font-semibold text-red-500'
                          }
                        >
                          {tx.points >= 0 ? (
                            <TrendingUp className='h-3 w-3' />
                          ) : (
                            <TrendingDown className='h-3 w-3' />
                          )}
                          {tx.points >= 0 ? '+' : ''}
                          {tx.points.toLocaleString('vi-VN')}
                        </span>
                      </TableCell>
                      <TableCell className='text-right text-gray-600'>
                        {tx.balanceAfter.toLocaleString('vi-VN')}
                      </TableCell>
                      <TableCell className='max-w-xs truncate text-sm text-gray-600'>
                        {tx.description ?? '—'}
                      </TableCell>
                      <TableCell className='text-sm text-gray-500'>
                        {tx.createdAt
                          ? new Date(tx.createdAt).toLocaleString('vi-VN')
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {history.totalPages > 1 && (
            <div className='flex items-center justify-between'>
              <p className='text-sm text-gray-500'>
                Trang {page} / {history.totalPages} — {history.totalItems} giao
                dịch
              </p>
              <div className='flex gap-2'>
                <Button
                  size='sm'
                  variant='outline'
                  disabled={page <= 1 || loading}
                  onClick={() => handlePageChange(page - 1)}
                >
                  Trước
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  disabled={page >= history.totalPages || loading}
                  onClick={() => handlePageChange(page + 1)}
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Tab 2 — Điều chỉnh điểm ─────────────────────────────────────────────────

function AdjustTab() {
  const [state, dispatch, pending] = useActionState(
    adjustPointsAction,
    createInitialActionState(),
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.eventId === 0) return;
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state.eventId, state.ok, state.message]);

  return (
    <form
      ref={formRef}
      action={dispatch}
      className='max-w-lg space-y-5'
    >
      <div>
        <label className='mb-1.5 block text-sm font-medium text-gray-700'>
          User ID <span className='text-red-500'>*</span>
        </label>
        <Input
          name='userId'
          placeholder='Nhập UUID của người dùng'
        />
        {state.fieldErrors?.userId && (
          <p className='mt-1 text-xs text-red-500'>
            {state.fieldErrors.userId[0]}
          </p>
        )}
      </div>

      <div>
        <label className='mb-1.5 block text-sm font-medium text-gray-700'>
          Điểm điều chỉnh <span className='text-red-500'>*</span>
        </label>
        <Input
          name='points'
          type='number'
          placeholder='Số dương để cộng, số âm để trừ (VD: 100 hoặc -50)'
        />
        <p className='mt-1 text-xs text-gray-500'>
          Nhập số dương để cộng điểm, số âm để trừ điểm.
        </p>
        {state.fieldErrors?.points && (
          <p className='mt-1 text-xs text-red-500'>
            {state.fieldErrors.points[0]}
          </p>
        )}
      </div>

      <div>
        <label className='mb-1.5 block text-sm font-medium text-gray-700'>
          Mô tả lý do <span className='text-red-500'>*</span>
        </label>
        <Input
          name='description'
          placeholder='VD: Bù điểm do lỗi hệ thống, quà tặng sự kiện...'
        />
        {state.fieldErrors?.description && (
          <p className='mt-1 text-xs text-red-500'>
            {state.fieldErrors.description[0]}
          </p>
        )}
      </div>

      <Button
        type='submit'
        disabled={pending}
      >
        {pending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
        Xác nhận điều chỉnh
      </Button>
    </form>
  );
}

// ─── Tab 3 — Cấu hình ────────────────────────────────────────────────────────

function ConfigTab() {
  const configs = [
    {
      label: 'Tỷ lệ tích điểm',
      value: '1.000 VND = 1 điểm',
      desc: 'Mỗi 1.000 VND chi tiêu, khách hàng được tích 1 điểm thưởng.',
    },
    {
      label: 'Tỷ lệ quy đổi',
      value: '1 điểm = 1.000 VND',
      desc: 'Điểm thưởng được sử dụng như tiền mặt khi thanh toán đơn hàng.',
    },
    {
      label: 'Điểm tối thiểu để đổi',
      value: '100 điểm',
      desc: 'Khách hàng cần tích đủ 100 điểm mới có thể sử dụng.',
    },
    {
      label: 'Thời hạn điểm',
      value: '12 tháng',
      desc: 'Điểm không được sử dụng trong 12 tháng sẽ bị hết hạn.',
    },
    {
      label: 'Điểm tối đa mỗi đơn',
      value: '500 điểm',
      desc: 'Tối đa 500 điểm (tương đương 500.000 VND) có thể dùng cho một đơn hàng.',
    },
  ];

  return (
    <div className='max-w-2xl space-y-4'>
      <div className='rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700'>
        <strong>Lưu ý:</strong> Cấu hình hệ thống điểm thưởng được quản lý ở
        tầng backend. Liên hệ bộ phận kỹ thuật để thay đổi các thông số này.
      </div>

      <div className='overflow-hidden rounded-xl border border-gray-200'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Thông số</TableHead>
              <TableHead>Giá trị</TableHead>
              <TableHead>Mô tả</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {configs.map((c) => (
              <TableRow key={c.label}>
                <TableCell className='font-medium'>{c.label}</TableCell>
                <TableCell>
                  <Badge variant='secondary'>{c.value}</Badge>
                </TableCell>
                <TableCell className='text-sm text-gray-500'>
                  {c.desc}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RewardManagement() {
  return (
    <Tabs defaultValue='lookup'>
      <TabsList className='mb-6'>
        <TabsTrigger value='lookup'>
          <History className='mr-1.5 h-4 w-4' />
          Tra cứu điểm
        </TabsTrigger>
        <TabsTrigger value='adjust'>
          <Coins className='mr-1.5 h-4 w-4' />
          Điều chỉnh điểm
        </TabsTrigger>
        <TabsTrigger value='config'>
          <Settings className='mr-1.5 h-4 w-4' />
          Cấu hình
        </TabsTrigger>
      </TabsList>

      <TabsContent value='lookup'>
        <LookupTab />
      </TabsContent>

      <TabsContent value='adjust'>
        <AdjustTab />
      </TabsContent>

      <TabsContent value='config'>
        <ConfigTab />
      </TabsContent>
    </Tabs>
  );
}
