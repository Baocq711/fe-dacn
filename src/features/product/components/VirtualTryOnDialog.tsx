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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useActionState } from 'react';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { uploadPersonImageAction } from '@/features/product/actions/upload-person-image.action';
import { createVirtualTryOn } from '@/features/product/services/vton.service';
import {
  QUALITY_PRESET_STEPS,
  type ClothType,
  type QualityPreset,
  type VirtualTryOnResponse,
} from '@/features/product/types/vton.types';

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
  const [clothType, setClothType] = React.useState<ClothType>('upper');
  const [qualityPreset, setQualityPreset] =
    React.useState<QualityPreset>('balanced');
  const [result, setResult] = React.useState<VirtualTryOnResponse | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string>('');

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Server action state for upload
  const [uploadState, uploadAction, isUploading] = useActionState(
    uploadPersonImageAction,
    createInitialActionState(),
  );

  // Revoke object URL on unmount to avoid leaks
  React.useEffect(() => {
    return () => {
      if (personPreviewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(personPreviewUrl);
      }
    };
  }, [personPreviewUrl]);

  // React to upload result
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

  // Track uploading state
  React.useEffect(() => {
    if (isUploading) {
      setDialogState('uploading');
    }
  }, [isUploading]);

  // Reset when dialog closes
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

    // Revoke previous preview
    if (personPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(personPreviewUrl);
    }

    // Validate size client-side for fast feedback
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Dung lượng tối đa 8MB');
      return;
    }

    setPersonPreviewUrl(URL.createObjectURL(file));
    setPersonImageUrl(null); // Reset previous CDN URL

    const fd = new FormData();
    fd.append('personImage', file);
    React.startTransition(() => {
      uploadAction(fd);
    });

    // Reset input so same file can be re-selected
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
        clothType,
        numInferenceSteps: QUALITY_PRESET_STEPS[qualityPreset],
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
      // Fallback: open in new tab so user can save manually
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
      <DialogContent
        className='flex max-h-[90vh] max-w-3xl flex-col gap-0 p-0'
        style={{
          minWidth: '48rem',
        }}
      >
        <DialogHeader className='shrink-0 border-b px-6 py-4'>
          <DialogTitle>Thử đồ ảo — {productName}</DialogTitle>
        </DialogHeader>

        <div className='grid min-w-42 flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-2'>
          {/* Left — Form */}
          <div className='flex flex-col gap-5'>
            {/* Person image upload */}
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

            {/* Cloth image (read-only) */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Ảnh trang phục</Label>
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

            {/* Cloth type */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Loại trang phục</Label>
              <RadioGroup
                value={clothType}
                onValueChange={(v) => setClothType(v as ClothType)}
                className='gap-2'
              >
                {(
                  [
                    { value: 'upper', label: 'Áo (phần trên)' },
                    { value: 'overall', label: 'Bộ liền / Váy dài' },
                  ] as const
                ).map(({ value, label }) => (
                  <div
                    key={value}
                    className='flex items-center gap-2'
                  >
                    <RadioGroupItem
                      value={value}
                      id={`cloth-${value}`}
                    />
                    <Label
                      htmlFor={`cloth-${value}`}
                      className='cursor-pointer text-sm font-normal'
                    >
                      {label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* Quality preset */}
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Chất lượng</Label>
              <ToggleGroup
                type='single'
                variant='outline'
                spacing={0}
                value={qualityPreset}
                onValueChange={(v) => {
                  if (v) setQualityPreset(v as QualityPreset);
                }}
                className='flex w-full rounded-2xl'
              >
                {(
                  [
                    { value: 'fast', label: 'Nhanh' },
                    { value: 'balanced', label: 'Cân bằng' },
                    { value: 'quality', label: 'Chất lượng' },
                  ] as const
                ).map(({ value, label }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            {/* Submit */}
            <Button
              className='mt-auto h-11 rounded-full'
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
          </div>

          {/* Right — Result preview */}
          <div className='flex flex-col gap-3'>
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

            {/* Result meta + actions */}
            {dialogState === 'result' && result && (
              <div className='flex flex-col gap-2'>
                <p className='text-xs text-gray-400'>
                  Thời gian xử lý: {result.processingTime.toFixed(1)}s
                </p>
                <div className='flex gap-2'>
                  <Button
                    variant='outline'
                    className='flex-1'
                    onClick={handleRetry}
                  >
                    <RotateCcw className='mr-2 h-4 w-4' />
                    Thử lại
                  </Button>
                  <Button
                    className='flex-1'
                    onClick={handleDownload}
                  >
                    <Download className='mr-2 h-4 w-4' />
                    Tải xuống
                  </Button>
                </div>
              </div>
            )}

            {dialogState === 'error' && (
              <Button
                variant='outline'
                onClick={handleRetry}
              >
                <RotateCcw className='mr-2 h-4 w-4' />
                Thử lại
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
