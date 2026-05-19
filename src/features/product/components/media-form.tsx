'use client';

import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { uploadProductImagesAction } from '../actions/upload-product-images.action';

interface MediaFormProps {
  value: string[];
  onChange: (urls: string[]) => void;
}

export default function MediaForm({ value, onChange }: MediaFormProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remaining = 10 - value.length;
    if (remaining <= 0) {
      toast.error('Tối đa 10 ảnh');
      return;
    }

    const toUpload = Array.from(files).slice(0, remaining);
    const formData = new FormData();
    toUpload.forEach((f) => formData.append('files', f));

    startTransition(async () => {
      const result = await uploadProductImagesAction(formData);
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
    <div className='mt-6 flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Hình ảnh sản phẩm
          {value.length > 0 && (
            <CheckCircle2 className='size-6 text-green-600' />
          )}
        </div>
        <button
          type='button'
          onClick={() => setCollapsed(!collapsed)}
          className='rounded p-1 hover:bg-gray-100'
        >
          <ChevronDown
            className={`size-5 transition-transform ${collapsed ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {!collapsed && (
        <div className='space-y-4'>
          {/* Preview grid */}
          {value.length > 0 && (
            <div className='grid grid-cols-3 gap-3 sm:grid-cols-5'>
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
                  className={`group relative aspect-square cursor-grab overflow-hidden rounded-lg border border-gray-200 transition-opacity active:cursor-grabbing ${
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
                    className='absolute top-1 right-1 hidden rounded-full bg-red-500 p-0.5 text-white group-hover:block'
                  >
                    <Trash2 className='size-3' />
                  </button>
                  {idx === 0 && (
                    <span className='absolute right-0 bottom-0 left-0 bg-black/50 py-0.5 text-center text-xs text-white'>
                      Chính
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Upload area */}
          <div
            className='flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-8 text-sm text-gray-500 hover:border-gray-400 hover:bg-gray-50'
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
          >
            {isPending ? (
              <>
                <Loader2 className='size-8 animate-spin text-gray-400' />
                <span>Đang upload...</span>
              </>
            ) : (
              <>
                <Upload className='size-8 text-gray-400' />
                <span>
                  Kéo thả ảnh vào đây hoặc{' '}
                  <span className='text-primary font-medium'>chọn file</span>
                </span>
                <span className='text-xs text-gray-400'>
                  PNG, JPG, WEBP • Tối đa 10 ảnh
                </span>
              </>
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
      )}
    </div>
  );
}
