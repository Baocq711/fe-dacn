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
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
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
    if (result.ok) {
      toast.success('Cập nhật hình ảnh thành công');
      onImagesUpdated?.(newImages);
    } else {
      toast.error(result.message);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (result.ok && result.data) {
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

  const handleDrop = async (index: number) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newImages = [...images];
    const [moved] = newImages.splice(dragIndex, 1);
    newImages.splice(index, 0, moved);
    setDragIndex(null);
    setDragOverIndex(null);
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
            key={`${url}-${index}`}
            draggable
            onDragStart={(event) => {
              setDragIndex(index);
              event.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOverIndex(index);
            }}
            onDrop={(event) => {
              event.preventDefault();
              void handleDrop(index);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setDragOverIndex(null);
            }}
            className={`relative aspect-square cursor-grab overflow-hidden rounded-lg border bg-gray-50 transition-opacity active:cursor-grabbing ${
              dragIndex === index ? 'opacity-50' : ''
            } ${
              dragOverIndex === index && dragIndex !== null
                ? 'ring-primary/40 ring-2'
                : ''
            }`}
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
              draggable={false}
              className='absolute top-1 right-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600'
            >
              <X className='h-3 w-3' />
            </button>
            {index === 0 && (
              <span className='absolute right-0 bottom-0 left-0 bg-black/50 py-0.5 text-center text-xs text-white'>
                ChÃ­nh
              </span>
            )}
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
