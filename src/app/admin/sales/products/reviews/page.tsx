'use client';

import React, { useState } from 'react';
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
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import reviewData from '@/lib/mockData/mockReview';
import {
  Check,
  X,
  MoreVertical,
  Eye,
  Star,
  FilterIcon,
  Search,
} from 'lucide-react';
import { useEffect } from 'react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';

const ProductReviewPage = () => {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filters, setFilters] = React.useState<{
    query: string;
    status: 'approved' | 'rejected' | null;
  }>({
    query: '',
    status: null,
  });

  const filteredReviews = reviewData.filter((review) => {
    const matchesQuery =
      review.productName.toLowerCase().includes(filters.query.toLowerCase()) ||
      review.reviewerName.toLowerCase().includes(filters.query.toLowerCase());

    const matchesStatus = filters.status
      ? review.status === filters.status
      : true;

    return matchesQuery && matchesStatus;
  });
  const [openReview, setOpenReview] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);
  const [reviews, setReviews] = useState(reviewData);
  const [selectedReviewDate, setSelectedReviewDate] = useState<string>('');
  const selectedReview = reviews.find((r) => r.id === selectedReviewId) as
    | ((typeof reviewData)[number] & {
        title?: string;
        verified?: boolean;
        productCategory?: string;
        auditTrail?: Array<{
          action: string;
          timestamp: string;
          moderator: string;
          notes: string;
        }>;
      })
    | undefined;

  const updateReviewStatus = (id: number, status: string) => {
    setReviews((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  useEffect(() => {
    if (selectedReviewId != null) {
      const d = reviews.find((r) => r.id === selectedReviewId)?.date;
      if (d) {
        // format date on client only to avoid SSR/CSR mismatch
        try {
          setSelectedReviewDate(new Date(d).toLocaleDateString());
        } catch {
          setSelectedReviewDate(String(d));
        }
      } else {
        setSelectedReviewDate('');
      }
    } else {
      setSelectedReviewDate('');
    }
  }, [selectedReviewId, reviews]);

  return (
    <div className='mt-6 flex gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='flex flex-1 flex-col gap-6'>
        <div className='flex flex-row items-center justify-between px-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-2 text-2xl font-bold'>Product Review Page</h1>
            <p className='ml-2 text-gray-600'>
              This is where you can manage product reviews.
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
                  Products &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Reviews Management
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className='flex items-start justify-between gap-4 px-4'>
          <div className='relative mb-4 flex flex-row justify-end px-4'>
            <Search className='absolute top-3 left-6 ml-2 h-4 w-4 text-gray-400' />
            <Input
              type='text'
              placeholder='Search reviews...'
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
                  className='ml-2 rounded-md px-2 py-2 transition-colors hover:text-white hover:ring-[#ff786cff]'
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
                  Approved Reviews
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'rejected' }))
                  }
                  className='cursor-pointer'
                >
                  Rejected Reviews
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setFilters((f) => ({ ...f, status: null }))}
                  className='cursor-pointer'
                >
                  Clear Filter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className='flex items-center gap-2 px-4'>
            <button
              className='rounded-md bg-gray-200 px-4 py-2 text-black transition-colors hover:bg-gray-300'
              onClick={() => {
                setReviews((prev) =>
                  prev.map((review) =>
                    selectedIds.includes(review.id)
                      ? { ...review, status: 'rejected' }
                      : review,
                  ),
                );

                setSelectedIds([]);
              }}
            >
              Reject Selected
            </button>
            <button
              className='rounded-md bg-[#ff786cff] px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]/90'
              onClick={() => {
                setReviews((prev) =>
                  prev.map((review) =>
                    selectedIds.includes(review.id)
                      ? { ...review, status: 'approved' }
                      : review,
                  ),
                );

                setSelectedIds([]);
              }}
            >
              Approve Selected
            </button>
          </div>
        </div>

        <div className='flex-1 px-4'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-px'>
                  <Checkbox
                    checked={
                      filteredReviews.length > 0 &&
                      filteredReviews.every((r) => selectedIds.includes(r.id))
                    }
                    onCheckedChange={(checked) =>
                      setSelectedIds(
                        checked === true
                          ? filteredReviews.map((r) => r.id)
                          : [],
                      )
                    }
                  />
                </TableHead>
                <TableHead className='text-center'>Review ID</TableHead>
                <TableHead>Product Name</TableHead>
                <TableHead>Reviewer</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead className='text-center'>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews
                .filter((review) => {
                  const matchesQuery =
                    review.productName
                      .toLowerCase()
                      .includes(filters.query.toLowerCase()) ||
                    review.reviewerName
                      .toLowerCase()
                      .includes(filters.query.toLowerCase());

                  const matchesStatus = filters.status
                    ? review.status === filters.status
                    : true;

                  return matchesQuery && matchesStatus;
                })
                .map((review) => (
                  <TableRow
                    key={review.id}
                    onClick={() =>
                      router.push(`/admin/sales/products/reviews/${review.id}`)
                    }
                    className='cursor-pointer hover:bg-gray-100'
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(review.id)}
                        onClick={(e) => e.stopPropagation()}
                        onCheckedChange={(checked) =>
                          setSelectedIds((prev) =>
                            checked === true
                              ? [...prev, review.id]
                              : prev.filter((id) => id !== review.id),
                          )
                        }
                      />
                    </TableCell>
                    <TableCell className='text-center'>{review.id}</TableCell>
                    <TableCell className='max-w-xs truncate'>
                      <Image
                        src={`https://via.placeholder.com/24?text=${review.productImg.charAt(0)}`}
                        alt={review.productName}
                        width={24}
                        height={24}
                        className='mr-2 inline-block h-6 w-6 rounded-md object-cover'
                        unoptimized
                      />
                      {review.productName}
                    </TableCell>
                    <TableCell className='max-w-xs truncate'>
                      <Image
                        src={`https://via.placeholder.com/24?text=${review.reviewerImage.charAt(0)}`}
                        alt={review.reviewerName}
                        width={32}
                        height={32}
                        className='mr-2 inline-block h-8 w-8 rounded-full object-cover'
                        unoptimized
                      />
                      {review.reviewerName}
                    </TableCell>
                    <TableCell className='max-w-xs truncate'>
                      <div className='text-muted-foreground text-sm'>
                        {review.comment}
                      </div>
                      <div className='mt-1 flex flex-col gap-1'>
                        {review.attachFile && (
                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReviewId(review.id);
                              setOpenReview(true);
                            }}
                            className='text-left text-[#ff786cff] hover:underline'
                          >
                            View Attachment
                            {Array.isArray(review.attachFile) &&
                              ` (${review.attachFile.length})`}
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className='text-center'>
                      <div className='flex justify-center gap-1'>
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={`h-4 w-4 ${
                              index < review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {review.status === 'pending' ? (
                        <span className='rounded-xl bg-yellow-100 px-2 py-1 text-xs text-yellow-600'>
                          Pending
                        </span>
                      ) : review.status === 'approved' ? (
                        <span className='rounded-xl bg-green-100 px-2 py-1 text-xs text-green-500'>
                          Approved
                        </span>
                      ) : (
                        <span className='rounded-xl bg-red-100 px-2 py-1 text-xs text-red-500'>
                          Rejected
                        </span>
                      )}
                    </TableCell>
                    <TableCell>{review.date}</TableCell>
                    <TableCell>
                      <div className='flex items-center'>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant='ghost'
                              size='icon'
                              aria-label={`Actions for ${review.id}`}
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
                                setSelectedReviewId(review.id);
                                setOpenReview(true);
                              }}
                            >
                              <Eye className='mr-1 h-4 w-4 text-gray-400' />
                              View review
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                updateReviewStatus(review.id, 'approved')
                              }
                              className='text-green-500'
                            >
                              <Check className='mr-1 h-4 w-4 text-green-400' />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                updateReviewStatus(review.id, 'rejected')
                              }
                              className='text-red-500'
                            >
                              <X className='mr-1 h-4 w-4 text-red-400' />
                              Reject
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

        <Dialog
          open={openReview}
          onOpenChange={setOpenReview}
        >
          <DialogContent className='max-h-[90vh] w-[50vw] max-w-350'>
            <DialogHeader>
              <div className='flex w-full items-start justify-between'>
                <div>
                  <DialogTitle className='text-2xl'>
                    {selectedReview?.title ?? 'Review Title'}
                  </DialogTitle>
                  <div className='mt-1 flex items-center gap-3'>
                    <span className='text-sm text-gray-500'>
                      Submitted on {selectedReviewDate}
                    </span>
                    <div className='flex items-center gap-1'>
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={`h-4 w-4 ${
                            index < (selectedReview?.rating || 0)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className='ml-3 inline-block rounded bg-green-100 px-2 py-1 text-xs text-green-700'>
                      {selectedReview?.verified ? 'Purchase Verified' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </DialogHeader>

            <div className='max-h-[60vh] overflow-y-auto pr-2'>
              {selectedReviewId != null && (
                <div className='grid grid-cols-1 items-start gap-6 pt-4 md:grid-cols-[280px_1fr]'>
                  <div className='space-y-6'>
                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>
                        Reviewer Profile
                      </h3>
                      <div className='flex items-center gap-3'>
                        <Image
                          src={
                            selectedReview?.reviewerImage ||
                            'https://placehold.co/64x64'
                          }
                          alt={
                            selectedReview?.reviewerName || 'Reviewer avatar'
                          }
                          width={64}
                          height={64}
                          className='h-16 w-16 rounded-full object-cover'
                          unoptimized
                        />
                        <div>
                          <p className='font-semibold'>
                            {selectedReview?.reviewerName}
                          </p>
                          <p className='text-sm text-gray-500'>
                            {selectedReview?.reviewerEmail ?? ''}
                          </p>
                          <p className='mt-1 text-xs text-gray-400'>
                            Member since {selectedReviewDate}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>
                        Product Summary
                      </h3>
                      <div className='flex items-center gap-3'>
                        <Image
                          src={
                            selectedReview?.productImg ||
                            'https://placehold.co/48x48'
                          }
                          alt={selectedReview?.productName || 'Product image'}
                          width={48}
                          height={48}
                          className='h-12 w-12 rounded-md object-cover'
                          unoptimized
                        />
                        <div>
                          <p className='font-semibold'>
                            {selectedReview?.productName}
                          </p>
                          <p className='text-sm text-gray-500'>
                            {selectedReview?.productCategory ?? ''}
                          </p>
                          <p className='text-md font-bold text-gray-700'>
                            {selectedReview?.productPrice ?? ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='space-y-6'>
                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>Detail</h3>
                      <p className='wrap-break-word whitespace-pre-wrap text-gray-600'>
                        {selectedReview?.comment}
                      </p>
                    </div>

                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>
                        Attached Photos
                      </h3>
                      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                        {selectedReview?.attachFile?.map((file, idx) => (
                          <Image
                            key={idx}
                            src={file.imgage || 'https://placehold.co/640x360'}
                            alt={file.name || `Attachment ${idx + 1}`}
                            width={640}
                            height={360}
                            className='h-36 w-full rounded-md object-cover'
                            unoptimized
                          />
                        )) || (
                          <p className='text-gray-500'>
                            No attachment provided.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>
                        Moderation Notes
                      </h3>
                      <div className='rounded bg-gray-100 p-3 text-sm text-gray-700'>
                        <Input
                          type='text'
                          placeholder='Add a note...'
                          className='h-20 w-full border-0 bg-transparent shadow-none focus-visible:ring-0'
                        />
                      </div>
                    </div>

                    <div className='p-4'>
                      <h3 className='mb-2 text-lg font-semibold'>
                        Audit Trail
                      </h3>
                      <table className='w-full text-sm'>
                        <thead>
                          <tr className='text-left text-gray-500'>
                            <th className='py-2'>Action</th>
                            <th className='py-2'>Timestamp</th>
                            <th className='py-2'>Moderator</th>
                            <th className='py-2'>Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(
                            selectedReview?.auditTrail ?? [
                              {
                                action: 'Submitted',
                                timestamp: selectedReview?.date ?? '',
                                moderator: 'System',
                                notes: '-',
                              },
                            ]
                          ).map(
                            (
                              a: {
                                action: string;
                                timestamp: string;
                                moderator: string;
                                notes: string;
                              },
                              idx: number,
                            ) => (
                              <tr
                                key={idx}
                                className='border-t'
                              >
                                <td className='py-2'>{a.action}</td>
                                <td className='py-2'>{a.timestamp}</td>
                                <td className='py-2'>{a.moderator}</td>
                                <td className='py-2'>{a.notes}</td>
                              </tr>
                            ),
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className='flex items-center justify-end gap-3'>
              <Button
                variant='secondary'
                onClick={() => setOpenReview(false)}
              >
                Close
              </Button>
              <Button
                className='bg-red-600 text-white hover:bg-red-700'
                onClick={() => {
                  updateReviewStatus(selectedReviewId!, 'rejected');
                  setOpenReview(false);
                }}
              >
                <X className='mr-1 h-4 w-4 text-white' />
                Reject
              </Button>
              <Button
                className='bg-green-600 text-white hover:bg-green-700'
                onClick={() => {
                  updateReviewStatus(selectedReviewId!, 'approved');
                  setOpenReview(false);
                }}
              >
                <Check className='mr-1 h-4 w-4 text-white' />
                Approve
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ProductReviewPage;
