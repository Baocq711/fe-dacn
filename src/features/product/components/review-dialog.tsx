'use client';

import { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { Loader2, Star, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { uploadReviewImagesAction } from '@/features/product/actions/upload-review-images.action';
import { createReview } from '@/features/product/services/review.service';
import type { Review } from '@/features/product/types/review.types';

const MAX_IMAGES = 5;

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
  productImage?: string;
  orderId: string;
  onSubmitted?: (review: Review) => void;
}

export default function ReviewDialog({
  open,
  onOpenChange,
  productId,
  productName,
  productImage,
  orderId,
  onSubmitted,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, startUploadTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setRating(5);
    setHoverRating(null);
    setComment('');
    setImages([]);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm();
    onOpenChange(next);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`Tối đa ${MAX_IMAGES} ảnh`);
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    const formData = new FormData();
    toUpload.forEach((f) => formData.append('files', f));

    startUploadTransition(async () => {
      const result = await uploadReviewImagesAction(formData);
      if (result.ok && result.data) {
        setImages((prev) => [...prev, ...result.data!]);
      } else {
        toast.error(result.message);
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      toast.error('Vui lòng chọn số sao đánh giá');
      return;
    }
    setSubmitting(true);
    try {
      const review = await createReview(productId, {
        orderId,
        rating,
        comment: comment.trim() || undefined,
        images: images.length > 0 ? images : undefined,
      });
      if (!review) {
        toast.error('Không thể gửi đánh giá. Vui lòng thử lại.');
        return;
      }
      toast.success('Cảm ơn bạn đã đánh giá sản phẩm!');
      onSubmitted?.(review);
      handleOpenChange(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gửi đánh giá thất bại';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating ?? rating;

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Đánh giá sản phẩm</DialogTitle>
          <DialogDescription>
            Chia sẻ trải nghiệm của bạn để giúp khách hàng khác lựa chọn tốt
            hơn.
          </DialogDescription>
        </DialogHeader>

        <div className='flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3'>
          <Image
            src={productImage || '/placeholder-product.png'}
            alt={productName}
            width={56}
            height={56}
            className='h-14 w-14 rounded-md object-cover'
            unoptimized
          />
          <p className='line-clamp-2 text-sm font-medium text-gray-800'>
            {productName}
          </p>
        </div>

        <div className='space-y-2'>
          <p className='text-sm font-medium text-gray-700'>Chất lượng sản phẩm</p>
          <div className='flex items-center gap-1'>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type='button'
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(null)}
                onClick={() => setRating(value)}
                className='p-1'
                aria-label={`${value} sao`}
              >
                <Star
                  className={`h-7 w-7 transition-colors ${
                    value <= activeRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-gray-200 text-gray-200'
                  }`}
                />
              </button>
            ))}
            <span className='ml-2 text-sm text-gray-500'>
              {
                ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'][
                  activeRating
                ]
              }
            </span>
          </div>
        </div>

        <div className='space-y-2'>
          <p className='text-sm font-medium text-gray-700'>Nhận xét</p>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder='Hãy chia sẻ cảm nhận của bạn về sản phẩm này...'
            rows={4}
            maxLength={1000}
          />
          <p className='text-right text-xs text-gray-400'>
            {comment.length}/1000
          </p>
        </div>

        <div className='space-y-2'>
          <p className='text-sm font-medium text-gray-700'>
            Hình ảnh (tuỳ chọn)
          </p>
          <div className='flex flex-wrap gap-2'>
            {images.map((url, idx) => (
              <div
                key={url + idx}
                className='group relative h-20 w-20 overflow-hidden rounded-md border border-gray-200'
              >
                <Image
                  src={url}
                  alt={`Ảnh đánh giá ${idx + 1}`}
                  fill
                  className='object-cover'
                  unoptimized
                />
                <button
                  type='button'
                  onClick={() => removeImage(idx)}
                  className='absolute top-1 right-1 rounded-full bg-red-500 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100'
                  aria-label='Xoá ảnh'
                >
                  <Trash2 className='h-3 w-3' />
                </button>
              </div>
            ))}

            {images.length < MAX_IMAGES && (
              <button
                type='button'
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className='flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-gray-300 text-xs text-gray-500 hover:border-gray-400 hover:bg-gray-50 disabled:opacity-60'
              >
                {uploading ? (
                  <Loader2 className='h-5 w-5 animate-spin text-gray-400' />
                ) : (
                  <>
                    <Upload className='h-5 w-5 text-gray-400' />
                    <span>Thêm ảnh</span>
                  </>
                )}
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type='file'
            accept='image/*'
            multiple
            className='hidden'
            onChange={(e) => handleFiles(e.target.files)}
          />
          <p className='text-xs text-gray-400'>Tối đa {MAX_IMAGES} ảnh.</p>
        </div>

        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          >
            Huỷ
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || uploading}
          >
            {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
