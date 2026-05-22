'use client';

import * as React from 'react';
import Image from 'next/image';
import { Upload, X, Loader2, Download, RotateCcw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useActionState } from 'react';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { uploadPersonImageAction } from '@/features/product/actions/upload-person-image.action';
import { createVirtualTryOn } from '@/features/product/services/vton.service';
import type { VirtualTryOnResponse } from '@/features/product/types/vton.types';

type DialogState = 'idle' | 'uploading' | 'submitting' | 'result' | 'error';

interface VirtualTryOnDialogProps {
  productName: string;
  clothImageUrl: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function VirtualTryOnDialog({
  productName,
  clothImageUrl,
  open,
  onOpenChange,
}: VirtualTryOnDialogProps) {
  const [dialogState, setDialogState] = React.useState<DialogState>('idle');
  const [personPreviewUrl, setPersonPreviewUrl] = React.useState<string | null>(
    null,
  );
  const [personImageUrl, setPersonImageUrl] = React.useState<string | null>(
    null,
  );
  const [result, setResult] = React.useState<VirtualTryOnResponse | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string>('');

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [uploadState, uploadAction, isUploading] = useActionState(
    uploadPersonImageAction,
    createInitialActionState(),
  );

  React.useEffect(() => {
    return () => {
      if (personPreviewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(personPreviewUrl);
      }
    };
  }, [personPreviewUrl]);

  React.useEffect(() => {
    if (uploadState.eventId === 0) return;

    if (uploadState.ok && uploadState.data?.url) {
      setPersonImageUrl(uploadState.data.url);
      setDialogState('idle');
    } else if (!uploadState.ok) {
      toast.error(uploadState.message || 'Upload ảnh thất bại');
      setDialogState('idle');
    }
  }, [uploadState]);

  React.useEffect(() => {
    if (isUploading) {
      setDialogState('uploading');
    }
  }, [isUploading]);

  React.useEffect(() => {
    if (!open) {
      if (personPreviewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(personPreviewUrl);
      }
      setPersonPreviewUrl(null);
      setPersonImageUrl(null);
      setDialogState('idle');
      setResult(null);
      setErrorMessage('');
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (personPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(personPreviewUrl);
    }

    if (file.size > 8 * 1024 * 1024) {
      toast.error('Dung lượng tối đa 8MB');
      return;
    }

    setPersonPreviewUrl(URL.createObjectURL(file));
    setPersonImageUrl(null);

    const fd = new FormData();
    fd.append('personImage', file);
    React.startTransition(() => {
      uploadAction(fd);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePersonImage = () => {
    if (personPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(personPreviewUrl);
    }
    setPersonPreviewUrl(null);
    setPersonImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!personImageUrl || !clothImageUrl) return;

    setDialogState('submitting');
    setResult(null);
    setErrorMessage('');

    try {
      const res = await createVirtualTryOn({
        personImageUrl,
        clothImageUrl,
        garmentDescription: productName,
        isChecked: true,
        isCheckedCrop: true,
      });
      setResult(res);
      setDialogState('result');
    } catch {
      setDialogState('error');
      setErrorMessage('Xử lý thất bại. Vui lòng thử lại.');
    }
  };

  const handleRetry = () => {
    setDialogState('idle');
    setResult(null);
    setErrorMessage('');
  };

  const handleDownload = async () => {
    if (!result?.resultImageUrl) return;
    try {
      const res = await fetch(result.resultImageUrl, { mode: 'cors' });
      if (!res.ok) throw new Error('fetch failed');
      const blob = await res.blob();
      const ext = blob.type.split('/')[1]?.split(';')[0] || 'jpg';
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `vton-result-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(result.resultImageUrl, '_blank', 'noopener,noreferrer');
      toast.error('Không thể tải trực tiếp, đã mở ảnh ở tab mới');
    }
  };

  const isProcessing =
    dialogState === 'uploading' || dialogState === 'submitting';
  const canSubmit = !!personImageUrl && !!clothImageUrl && !isProcessing;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className='flex max-h-[90vh] max-w-5xl flex-col gap-0 p-0'>
        <DialogHeader className='shrink-0 border-b px-6 py-4'>
          <DialogTitle>Thử đồ ảo — {productName}</DialogTitle>
        </DialogHeader>

        <div className='flex flex-1 flex-col gap-6 overflow-y-auto p-6'>
          {/* Hàng 3 ảnh: model / áo / kết quả */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            {/* Ô 1 — Ảnh người dùng */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Ảnh của bạn</Label>
              <input
                ref={fileInputRef}
                type='file'
                accept='image/jpeg,image/png,image/gif,image/webp'
                className='hidden'
                onChange={handleFileChange}
              />
              {personPreviewUrl ? (
                <div className='relative aspect-3/4 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                  <Image
                    src={personPreviewUrl}
                    alt='Ảnh người dùng'
                    fill
                    className='object-cover'
                    unoptimized
                  />
                  {dialogState === 'uploading' && (
                    <div className='absolute inset-0 flex items-center justify-center bg-black/40'>
                      <Loader2 className='h-6 w-6 animate-spin text-white' />
                    </div>
                  )}
                  <button
                    onClick={handleRemovePersonImage}
                    disabled={isProcessing}
                    className='absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 disabled:opacity-40'
                    aria-label='Xóa ảnh'
                  >
                    <X className='h-4 w-4' />
                  </button>
                  {personImageUrl && (
                    <span className='absolute bottom-2 left-2 rounded-full bg-green-500 px-2 py-0.5 text-xs font-medium text-white'>
                      Đã tải lên
                    </span>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className='flex aspect-3/4 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 text-gray-500 transition-colors hover:border-gray-400 hover:bg-gray-100 disabled:opacity-40'
                >
                  <Upload className='h-8 w-8' />
                  <span className='text-sm font-medium'>Tải ảnh lên</span>
                  <span className='px-4 text-center text-xs text-gray-400'>
                    JPG, PNG, GIF, WebP — tối đa 8MB
                  </span>
                </button>
              )}
            </div>

            {/* Ô 2 — Ảnh trang phục (read-only) */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Trang phục</Label>
              <div className='relative aspect-3/4 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                {clothImageUrl ? (
                  <Image
                    src={clothImageUrl}
                    alt='Ảnh trang phục'
                    fill
                    className='object-cover'
                    unoptimized
                  />
                ) : (
                  <div className='flex h-full items-center justify-center text-sm text-gray-400'>
                    Chưa có ảnh
                  </div>
                )}
              </div>
            </div>

            {/* Ô 3 — Kết quả */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Kết quả</Label>
              <div className='relative flex aspect-3/4 w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                {dialogState === 'submitting' && (
                  <div className='flex flex-col items-center gap-3 p-6 text-center'>
                    <Loader2 className='h-10 w-10 animate-spin text-gray-400' />
                    <p className='text-sm text-gray-500'>
                      Đang xử lý, có thể mất 30–60 giây...
                    </p>
                  </div>
                )}

                {dialogState === 'result' && result && (
                  <Image
                    src={result.resultImageUrl}
                    alt='Kết quả thử đồ ảo'
                    fill
                    className='object-contain'
                    unoptimized
                  />
                )}

                {(dialogState === 'idle' || dialogState === 'uploading') && (
                  <p className='px-4 text-center text-sm text-gray-400'>
                    Kết quả sẽ hiển thị ở đây
                  </p>
                )}

                {dialogState === 'error' && (
                  <div className='flex flex-col items-center gap-3 p-6 text-center'>
                    <p className='text-sm text-red-500'>{errorMessage}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Khu điều khiển phía dưới */}
          <div className='flex flex-col gap-3'>
            {dialogState === 'result' && result && (
              <p className='text-center text-xs text-gray-400'>
                Thời gian xử lý: {result.processingTime.toFixed(1)}s
              </p>
            )}

            {dialogState === 'result' && result ? (
              <div className='mx-auto flex w-full max-w-md gap-2'>
                <Button
                  variant='outline'
                  className='h-11 flex-1 rounded-full'
                  onClick={handleRetry}
                >
                  <RotateCcw className='mr-2 h-4 w-4' />
                  Thử lại
                </Button>
                <Button
                  className='h-11 flex-1 rounded-full'
                  onClick={handleDownload}
                >
                  <Download className='mr-2 h-4 w-4' />
                  Tải xuống
                </Button>
              </div>
            ) : dialogState === 'error' ? (
              <Button
                variant='outline'
                className='mx-auto h-11 w-full max-w-md rounded-full'
                onClick={handleRetry}
              >
                <RotateCcw className='mr-2 h-4 w-4' />
                Thử lại
              </Button>
            ) : (
              <Button
                className='mx-auto h-11 w-full max-w-md rounded-full'
                onClick={handleSubmit}
                disabled={!canSubmit}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    {dialogState === 'uploading'
                      ? 'Đang upload...'
                      : 'Đang xử lý...'}
                  </>
                ) : (
                  'Tạo ảnh thử đồ'
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
