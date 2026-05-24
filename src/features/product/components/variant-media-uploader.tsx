'use client';

import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadProductImagesAction } from '../actions/upload-product-images.action';

interface VariantMediaUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  label?: string;
}

export default function VariantMediaUploader({
  value,
  onChange,
  max = 10,
  label = 'Hình ảnh biến thể',
}: VariantMediaUploaderProps) {
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remaining = max - value.length;
    if (remaining <= 0) {
      toast.error(`Tối đa ${max} ảnh`);
      return;
    }

    const toUpload = Array.from(files).slice(0, remaining);
    const formData = new FormData();
    toUpload.forEach((f) => formData.append('files', f));

    startTransition(async () => {
      const result = await uploadProductImagesAction(formData, 'variants');
      if (result.ok && result.data) {
        onChange([...value, ...result.data]);
        toast.success(`Đã upload ${result.data.length} ảnh`);
      } else {
        toast.error(result.message);
      }
    });

    if (inputRef.current) inputRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center justify-between text-sm font-medium text-gray-700'>
        <span>
          {label}{' '}
          <span className='text-xs text-gray-400'>
            ({value.length}/{max})
          </span>
        </span>
      </div>

      <div className='flex flex-wrap gap-2'>
        {value.map((url, idx) => (
          <div
            key={url + String(idx)}
            draggable
            onDragStart={(e) => {
              setDragIndex(idx);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIndex(idx);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex === null) return;
              const next = [...value];
              const [moved] = next.splice(dragIndex, 1);
              next.splice(idx, 0, moved);
              setDragIndex(null);
              setDragOverIndex(null);
              onChange(next);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setDragOverIndex(null);
            }}
            className={`group relative size-20 cursor-grab overflow-hidden rounded-md border border-gray-200 transition-opacity active:cursor-grabbing ${
              dragIndex === idx ? 'opacity-50' : ''
            } ${dragOverIndex === idx && dragIndex !== null ? 'ring-primary/40 ring-2' : ''}`}
          >
            <Image
              src={url}
              alt={`Ảnh ${idx + 1}`}
              fill
              className='object-cover'
              unoptimized
            />
            <button
              type='button'
              onClick={() => removeImage(idx)}
              draggable={false}
              className='absolute top-0.5 right-0.5 hidden rounded-full bg-red-500 p-0.5 text-white group-hover:block'
            >
              <Trash2 className='size-3' />
            </button>
            {idx === 0 && (
              <span className='absolute right-0 bottom-0 left-0 bg-black/50 py-0.5 text-center text-[10px] text-white'>
                Chính
              </span>
            )}
          </div>
        ))}

        {value.length < max && (
          <button
            type='button'
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            disabled={isPending}
            className='flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:bg-gray-50 disabled:opacity-50'
          >
            {isPending ? (
              <Loader2 className='size-5 animate-spin' />
            ) : (
              <>
                <Plus className='size-5' />
                <span className='text-[10px]'>Thêm ảnh</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type='file'
        accept='image/*'
        multiple
        className='hidden'
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
