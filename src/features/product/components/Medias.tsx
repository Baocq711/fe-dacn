'use client';
import * as React from 'react';
import { Plus, X } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Product } from '@/features/product/types/product.types';
import { uploadProductImagesAction } from '@/features/product/actions/upload-product-images.action';
import { updateProductAction } from '@/features/product/actions/update-product.action';

interface MediasProps {
  product: Product | null;
  onImagesUpdated?: (images: string[]) => void;
}

const MediasManagement = ({ product, onImagesUpdated }: MediasProps) => {
  const [images, setImages] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (product) {
      setImages(product.images ?? []);
    }
  }, [product]);

  const saveImages = async (newImages: string[]) => {
    if (!product) return;
    const result = await updateProductAction(product.productId, {
      images: newImages,
    });
    if (result.success) {
      toast.success('Cập nhật hình ảnh thành công');
      onImagesUpdated?.(newImages);
    } else {
      toast.error(result.message);
    }
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    if (images.length + files.length > 10) {
      toast.error('Tối đa 10 hình ảnh');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append('files', file);
      }
      const result = await uploadProductImagesAction(formData);
      if (result.success && result.data) {
        const newImages = [...images, ...result.data];
        setImages(newImages);
        await saveImages(newImages);
      } else {
        toast.error(result.message);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = async (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    await saveImages(newImages);
  };

  return (
    <div className='flex flex-col gap-4'>
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        multiple
        className='hidden'
        onChange={handleFileChange}
      />

      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4'>
        {images.map((url, index) => (
          <div
            key={index}
            className='relative aspect-square overflow-hidden rounded-lg border bg-gray-50'
          >
            <Image
              src={url}
              alt={`Ảnh sản phẩm ${index + 1}`}
              fill
              className='object-cover'
            />
            <button
              type='button'
              onClick={() => handleRemove(index)}
              className='absolute right-1 top-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600'
            >
              <X className='h-3 w-3' />
            </button>
          </div>
        ))}
        {images.length < 10 && (
          <button
            type='button'
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className='flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-orange-400 hover:text-orange-400 disabled:opacity-50'
          >
            <Plus className='h-8 w-8' />
          </button>
        )}
      </div>

      {uploading && (
        <p className='text-sm text-gray-500'>Đang upload hình ảnh...</p>
      )}

      <p className='text-xs text-gray-400'>
        Tối đa 10 hình ảnh. Nhấn vào ảnh để xóa.
      </p>

      {images.length > 0 && (
        <Button
          type='button'
          onClick={() => saveImages(images)}
          className='w-fit bg-orange-500 hover:bg-orange-600'
        >
          Lưu hình ảnh
        </Button>
      )}
    </div>
  );
};

export default MediasManagement;
