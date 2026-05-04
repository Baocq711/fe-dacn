'use client';

import { useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fetchCategories } from '@/features/product/services/product.service';
import type { Category } from '@/features/product/types/product.types';
import type { CreateProductFormValues } from '../schemas/create-product.schema';

export default function DetailForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CreateProductFormValues>();

  const [collapsed, setCollapsed] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchCategories({ limit: 100 })
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  return (
    <div className='flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Thông tin chung
          <CheckCircle2 className='size-6 text-green-600' />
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
        <div className='flex flex-col gap-4'>
          {/* Name */}
          <div className='space-y-1'>
            <Label>
              Tên sản phẩm <span className='text-red-500'>*</span>
            </Label>
            <Input
              placeholder='Nhập tên sản phẩm'
              {...register('name')}
            />
            {errors.name && (
              <p className='text-sm text-red-500'>{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div className='space-y-1'>
            <Label>Mô tả</Label>
            <Textarea
              placeholder='Mô tả sản phẩm...'
              rows={4}
              {...register('description')}
            />
            {errors.description && (
              <p className='text-sm text-red-500'>
                {errors.description.message}
              </p>
            )}
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {/* Base Price */}
            <div className='space-y-1'>
              <Label>
                Giá gốc (₫) <span className='text-red-500'>*</span>
              </Label>
              <Input
                type='number'
                min={0}
                placeholder='0'
                {...register('basePrice')}
              />
              {errors.basePrice && (
                <p className='text-sm text-red-500'>
                  {errors.basePrice.message}
                </p>
              )}
            </div>

            {/* Category */}
            <div className='space-y-1'>
              <Label>Danh mục</Label>
              <Controller
                control={control}
                name='categoryId'
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? ''}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Chọn danh mục' />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem
                          key={c.categoryId}
                          value={c.categoryId}
                        >
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId && (
                <p className='text-sm text-red-500'>
                  {errors.categoryId.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
