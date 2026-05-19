'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2, Gift, History } from 'lucide-react';
import {
  getPointsBalance,
  getPointHistory,
} from '@/features/loyalty/services/loyalty.service';
import type {
  PointTransaction,
  PointTransactionType,
} from '@/features/loyalty/types/loyalty.types';

interface RewardsCustomerProps {
  userId: string;
}

const TYPE_LABELS: Record<PointTransactionType, string> = {
  earn: 'Tích điểm',
  redeem: 'Đổi điểm',
  refund: 'Hoàn điểm',
  adjust: 'Điều chỉnh',
};

const TYPE_COLORS: Record<PointTransactionType, string> = {
  earn: 'bg-green-100 text-green-800',
  redeem: 'bg-orange-100 text-orange-800',
  refund: 'bg-blue-100 text-blue-800',
  adjust: 'bg-purple-100 text-purple-800',
};

const PAGE_SIZE = 10;

export default function RewardsCustomer({ userId }: RewardsCustomerProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterType, setFilterType] = useState<PointTransactionType | 'ALL'>(
    'ALL',
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPointsBalance(userId)
      .then((res) => setBalance(res.points))
      .catch(() => toast.error('Không thể tải số dư điểm thưởng'));
  }, [userId]);

  useEffect(() => {
    setLoading(true);
    getPointHistory(userId, { page: currentPage, perPage: PAGE_SIZE })
      .then((res) => {
        setTransactions(res.transactions ?? []);
        setTotalPages(res.totalPages ?? 1);
      })
      .catch(() => toast.error('Không thể tải lịch sử điểm thưởng'))
      .finally(() => setLoading(false));
  }, [userId, currentPage]);

  const filtered =
    filterType === 'ALL'
      ? transactions
      : transactions.filter((t) => t.type === filterType);

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='space-y-1'>
        <h1 className='text-2xl font-bold'>My Rewards</h1>
        <p className='text-gray-600'>
          Xem số điểm tích lũy và lịch sử giao dịch.
        </p>
      </div>

      {/* Balance card */}
      <div className='flex items-center gap-4 rounded-lg border bg-orange-50 p-5'>
        <Gift className='h-10 w-10 text-orange-500' />
        <div>
          <p className='text-sm text-gray-500'>Tổng điểm hiện có</p>
          <p className='text-3xl font-bold text-orange-600'>
            {balance === null ? '—' : balance.toLocaleString()}
            <span className='ml-1 text-base font-medium text-orange-400'>
              điểm
            </span>
          </p>
        </div>
      </div>

      {/* History */}
      <div>
        <div className='mb-3 flex items-center justify-between'>
          <h2 className='flex items-center gap-2 text-lg font-semibold'>
            <History className='h-5 w-5' />
            Lịch sử điểm thưởng
          </h2>
          <div className='flex flex-wrap gap-2'>
            {(['ALL', 'earn', 'redeem', 'refund', 'adjust'] as const).map(
              (t) => (
                <button
                  key={t}
                  onClick={() => {
                    setFilterType(t);
                    setCurrentPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    filterType === t
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t === 'ALL' ? 'Tất cả' : TYPE_LABELS[t]}
                </button>
              ),
            )}
          </div>
        </div>

        {loading ? (
          <div className='flex justify-center py-10'>
            <Loader2 className='h-6 w-6 animate-spin text-gray-400' />
          </div>
        ) : filtered.length === 0 ? (
          <p className='py-8 text-center text-gray-500'>
            Chưa có giao dịch nào.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ngày</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead className='text-right'>Điểm</TableHead>
                <TableHead className='text-right'>Số dư sau</TableHead>
                <TableHead>Mô tả</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tx) => (
                <TableRow key={tx.pointTransactionId}>
                  <TableCell className='text-sm whitespace-nowrap text-gray-600'>
                    {tx.createdAt
                      ? new Date(tx.createdAt).toLocaleDateString('vi-VN')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        TYPE_COLORS[tx.type] ?? 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {TYPE_LABELS[tx.type] ?? tx.type}
                    </span>
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold ${
                      tx.type === 'earn' || tx.type === 'refund'
                        ? 'text-green-600'
                        : 'text-red-500'
                    }`}
                  >
                    {tx.type === 'earn' || tx.type === 'refund' ? '+' : '-'}
                    {Math.abs(tx.points).toLocaleString()}
                  </TableCell>
                  <TableCell className='text-right text-gray-600'>
                    {tx.balanceAfter.toLocaleString()}
                  </TableCell>
                  <TableCell className='max-w-xs truncate text-sm text-gray-500'>
                    {tx.description ?? tx.referenceId ?? '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className='mt-4 flex justify-end gap-2'>
            <Button
              variant='outline'
              size='sm'
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Trước
            </Button>
            <span className='flex items-center px-2 text-sm text-gray-600'>
              {currentPage} / {totalPages}
            </span>
            <Button
              variant='outline'
              size='sm'
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Sau
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
