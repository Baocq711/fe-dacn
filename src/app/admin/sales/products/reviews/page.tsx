'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Check,
  X,
  MoreVertical,
  Eye,
  Star,
  FilterIcon,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  fetchReviews,
  moderateReview,
  deleteReview,
} from '@/features/product/services/review.service';
import type { Review } from '@/features/product/types/review.types';
import { toast } from 'sonner';
import Image from 'next/image';

const ProductReviewPage = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<{
    query: string;
    status: 'approved' | 'rejected' | null;
  }>({ query: '', status: null });

  const [openReview, setOpenReview] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [moderationNote, setModerationNote] = useState('');

  const selectedReview = reviews.find((r) => r.reviewId === selectedReviewId);

  const loadReviews = useCallback(async () => {
    setLoadingData(true);
    try {
      const params: Record<string, any> = { page: 1, limit: 100 };
      if (filters.status === 'approved') params.isApproved = true;
      if (filters.status === 'rejected') params.isApproved = false;
      const res = await fetchReviews(params);
      setReviews(res.reviews);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoadingData(false);
    }
  }, [filters.status]);

  useEffect(() => {
    loadReviews();
  }, [filters.status, loadReviews]);

  const filteredReviews = reviews.filter((review) => {
    if (!filters.query) return true;
    const q = filters.query.toLowerCase();
    return (
      review.reviewId.toLowerCase().includes(q) ||
      review.productId.toLowerCase().includes(q) ||
      review.userId.toLowerCase().includes(q) ||
      (review.comment?.toLowerCase().includes(q) ?? false)
    );
  });

  const getStatus = (review: Review) => {
    if (review.isApproved === true) return 'approved';
    if (review.isApproved === false) return 'rejected';
    return 'pending';
  };

  const handleModerate = async (
    reviewId: string,
    isApproved: boolean,
    note?: string,
  ) => {
    try {
      await moderateReview(reviewId, { approved: isApproved, reason: note });
      toast.success(isApproved ? 'Review approved' : 'Review rejected');
      setOpenReview(false);
      setSelectedReviewId(null);
      await loadReviews();
    } catch {
      toast.error('Failed to moderate review');
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      toast.success('Review deleted');
      await loadReviews();
    } catch {
      toast.error('Failed to delete review');
    }
  };

  const handleBulkModerate = async (isApproved: boolean) => {
    try {
      await Promise.all(
        selectedIds.map((id) =>
          moderateReview(id, { approved: isApproved }),
        ),
      );
      toast.success(
        isApproved ? 'Selected reviews approved' : 'Selected reviews rejected',
      );
      setSelectedIds([]);
      await loadReviews();
    } catch {
      toast.error('Failed to moderate selected reviews');
    }
  };

  return (
    <div className='container mx-auto mt-6 rounded-lg bg-white px-6 py-6 shadow'>
      <div className='flex flex-col gap-6'>
        <div className='flex flex-row items-center justify-between px-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-2 text-2xl font-bold'>
              Quản Lí Đánh Giá Sản Phẩm
            </h1>
            <p className='ml-2 text-gray-600'>
              Duyệt và quản lý đánh giá của khách hàng về sản phẩm.
            </p>
          </div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/products'>
                  Sản phẩm &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Quản lí đánh giá
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className='flex items-start justify-between gap-4'>
          <div className='relative mb-4 flex flex-row justify-end px-4'>
            <Search className='absolute top-3 left-6 ml-2 h-4 w-4 text-gray-400' />
            <Input
              type='text'
              placeholder='Tìm kiếm đánh giá...'
              value={filters.query}
              onChange={(e) =>
                setFilters((f) => ({ ...f, query: e.target.value }))
              }
              className='w-full px-3 py-2 pl-10 text-sm focus-visible:ring-[#ff786cff]'
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Filter reviews'
                  className='ml-2 rounded-md px-2 py-2'
                >
                  <FilterIcon className='h-4 w-4 text-gray-600' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='w-48'
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'approved' }))
                  }
                  className='cursor-pointer'
                >
                  Đã duyệt
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'rejected' }))
                  }
                  className='cursor-pointer'
                >
                  Bị từ chối
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setFilters((f) => ({ ...f, status: null }))}
                  className='cursor-pointer'
                >
                  Tất cả
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className='flex items-center gap-2 px-4'>
            <button
              className='rounded-md bg-gray-200 px-4 py-2 text-black transition-colors hover:bg-gray-300'
              onClick={() => handleBulkModerate(false)}
              disabled={selectedIds.length === 0}
            >
              Từ chối đã chọn
            </button>
            <button
              className='rounded-md bg-[#ff786cff] px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]/90'
              onClick={() => handleBulkModerate(true)}
              disabled={selectedIds.length === 0}
            >
              Duyệt đã chọn
            </button>
          </div>
        </div>

        <div className='flex-1'>
          {loadingData ? (
            <p className='py-8 text-center text-gray-500'>
              Đang tải đánh giá...
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-px'>
                    <Checkbox
                      checked={
                        filteredReviews.length > 0 &&
                        filteredReviews.every((r) =>
                          selectedIds.includes(r.reviewId),
                        )
                      }
                      onCheckedChange={(checked) =>
                        setSelectedIds(
                          checked === true
                            ? filteredReviews.map((r) => r.reviewId)
                            : [],
                        )
                      }
                    />
                  </TableHead>
                  <TableHead>ID Đánh Giá</TableHead>
                  <TableHead>ID Sản Phẩm</TableHead>
                  <TableHead>ID Người Dùng</TableHead>
                  <TableHead>Bình Luận</TableHead>
                  <TableHead className='text-center'>Xếp Hạng</TableHead>
                  <TableHead>Trạng Thái</TableHead>
                  <TableHead>Ngày</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReviews.map((review) => (
                  <TableRow
                    key={review.reviewId}
                    className='cursor-pointer hover:bg-gray-100'
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(review.reviewId)}
                        onClick={(e) => e.stopPropagation()}
                        onCheckedChange={(checked) =>
                          setSelectedIds((prev) =>
                            checked === true
                              ? [...prev, review.reviewId]
                              : prev.filter((id) => id !== review.reviewId),
                          )
                        }
                      />
                    </TableCell>
                    <TableCell className='font-mono text-xs'>
                      {review.reviewId}
                    </TableCell>
                    <TableCell className='max-w-30 truncate font-mono text-xs'>
                      {review.productId}
                    </TableCell>
                    <TableCell className='max-w-30 truncate font-mono text-xs'>
                      {review.userId}
                    </TableCell>
                    <TableCell className='max-w-xs truncate'>
                      <div className='text-muted-foreground text-sm'>
                        {review.comment ?? '—'}
                      </div>
                      {review.images && review.images.length > 0 && (
                        <button
                          type='button'
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedReviewId(review.reviewId);
                            setModerationNote('');
                            setOpenReview(true);
                          }}
                          className='text-left text-[#ff786cff] hover:underline'
                        >
                          View Images ({review.images.length})
                        </button>
                      )}
                    </TableCell>
                    <TableCell className='text-center'>
                      <div className='flex justify-center gap-1'>
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={`h-4 w-4 ${index < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatus(review) === 'pending' ? (
                        <span className='rounded-xl bg-yellow-100 px-2 py-1 text-xs text-yellow-600'>
                          Đang chờ
                        </span>
                      ) : getStatus(review) === 'approved' ? (
                        <span className='rounded-xl bg-green-100 px-2 py-1 text-xs text-green-500'>
                          Đã duyệt
                        </span>
                      ) : (
                        <span className='rounded-xl bg-red-100 px-2 py-1 text-xs text-red-500'>
                          Bị từ chối
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString()
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center'>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant='ghost'
                              size='icon'
                              aria-label='Review actions'
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreVertical className='h-4 w-4 text-gray-600' />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align='end'
                            onClick={(e) => e.stopPropagation()}
                          >
                            <DropdownMenuItem
                              onSelect={() => {
                                setSelectedReviewId(review.reviewId);
                                setModerationNote('');
                                setOpenReview(true);
                              }}
                            >
                              <Eye className='mr-1 h-4 w-4 text-gray-400' />
                              Xem chi tiết
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                handleModerate(review.reviewId, true)
                              }
                              className='text-green-500'
                            >
                              <Check className='mr-1 h-4 w-4 text-green-400' />
                              Duyệt
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                handleModerate(review.reviewId, false)
                              }
                              className='text-red-500'
                            >
                              <X className='mr-1 h-4 w-4 text-red-400' />
                              Từ chối
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => handleDelete(review.reviewId)}
                              className='text-red-600'
                            >
                              <Trash2 className='mr-1 h-4 w-4' />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Review Detail Dialog */}
        <Dialog
          open={openReview}
          onOpenChange={setOpenReview}
        >
          <DialogContent className='max-h-[90vh] w-[50vw] max-w-225 overflow-y-auto'>
            <DialogHeader>
              <DialogTitle className='text-2xl'>Chi Tiết Đánh Giá</DialogTitle>
              <DialogDescription>
                ID: {selectedReview?.reviewId}
              </DialogDescription>
            </DialogHeader>

            <div className='mt-4 space-y-4'>
              <div className='grid grid-cols-12 gap-x-4 gap-y-3'>
                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  ID sản phẩm:
                </div>
                <div className='col-span-9 font-mono text-sm'>
                  {selectedReview?.productId ?? '—'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  ID người dùng:
                </div>
                <div className='col-span-9 font-mono text-sm'>
                  {selectedReview?.userId ?? '—'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Xếp hạng:
                </div>
                <div className='col-span-9'>
                  <div className='flex gap-1'>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < (selectedReview?.rating ?? 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Trạng thái:
                </div>
                <div className='col-span-9 text-sm'>
                  {selectedReview &&
                    (getStatus(selectedReview) === 'approved' ? (
                      <span className='rounded-xl bg-green-100 px-2 py-1 text-xs text-green-500'>
                        Đã duyệt
                      </span>
                    ) : getStatus(selectedReview) === 'rejected' ? (
                      <span className='rounded-xl bg-red-100 px-2 py-1 text-xs text-red-500'>
                        Bị từ chối
                      </span>
                    ) : (
                      <span className='rounded-xl bg-yellow-100 px-2 py-1 text-xs text-yellow-600'>
                        Đang chờ
                      </span>
                    ))}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Ngày tạo:
                </div>
                <div className='col-span-9 text-sm'>
                  {selectedReview?.createdAt
                    ? new Date(selectedReview.createdAt).toLocaleString()
                    : '—'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Bình luận:
                </div>
                <div className='col-span-9 text-sm whitespace-pre-wrap'>
                  {selectedReview?.comment ?? '—'}
                </div>
              </div>

              {selectedReview?.images && selectedReview.images.length > 0 && (
                <div>
                  <h3 className='mb-2 text-base font-semibold'>Hình Ảnh</h3>
                  <div className='flex flex-wrap gap-2'>
                    {selectedReview.images.map((img, idx) => (
                      <Image
                        key={idx}
                        src={img}
                        alt={`Review image ${idx + 1}`}
                        width={96}
                        height={96}
                        className='h-24 w-24 rounded object-cover'
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className='mb-2 text-base font-semibold'>
                  Ghi Chú Kiểm Duyệt
                </h3>
                <div className='rounded bg-gray-100 p-3'>
                  <Input
                    type='text'
                    placeholder='Thêm lý do kiểm duyệt (tùy chọn)...'
                    value={moderationNote}
                    onChange={(e) => setModerationNote(e.target.value)}
                    className='h-12 w-full border-0 bg-transparent shadow-none focus-visible:ring-0'
                  />
                </div>
              </div>
            </div>

            <DialogFooter className='mt-4 flex items-center justify-end gap-3'>
              <Button
                variant='secondary'
                onClick={() => setOpenReview(false)}
              >
                Đóng
              </Button>
              {(() => {
                const status = selectedReview
                  ? getStatus(selectedReview)
                  : 'pending';
                const showApprove = status !== 'approved';
                const showReject = status !== 'rejected';
                return (
                  <>
                    {showReject && (
                      <Button
                        className='bg-red-600 text-white hover:bg-red-700'
                        onClick={() =>
                          selectedReviewId &&
                          handleModerate(
                            selectedReviewId,
                            false,
                            moderationNote || undefined,
                          )
                        }
                      >
                        <X className='mr-1 h-4 w-4 text-white' />
                        Từ chối
                      </Button>
                    )}

                    {showApprove && (
                      <Button
                        className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
                        onClick={() =>
                          selectedReviewId &&
                          handleModerate(
                            selectedReviewId,
                            true,
                            moderationNote || undefined,
                          )
                        }
                      >
                        <Check className='mr-1 h-4 w-4 text-white' />
                        Chấp nhận
                      </Button>
                    )}
                  </>
                );
              })()}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ProductReviewPage;
