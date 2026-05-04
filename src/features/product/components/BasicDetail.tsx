'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Product, Category } from '@/features/product/types/product.types';
import { fetchCategories } from '@/features/product/services/product.service';
import { updateProductAction } from '@/features/product/actions/update-product.action';

const schema = z.object({
  name: z.string().min(2, 'Tên sản phẩm tối thiểu 2 ký tự').max(200),
  basePrice: z.coerce
    .number({ error: 'Giá không hợp lệ' })
    .min(0, 'Giá phải >= 0'),
  categoryId: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface BasicDetailProps {
  product: Product | null;
}

const BasicDetail = ({ product }: BasicDetailProps) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      basePrice: 0,
      categoryId: undefined,
    },
  });

  useEffect(() => {
    fetchCategories({ limit: 100 }).then((res) =>
      setCategories(res.categories ?? []),
    );
  }, []);

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        basePrice: product.basePrice,
        categoryId: product.categoryId ?? undefined,
      });
    }
  }, [product, reset]);

  const onSubmit = async (values: FormValues) => {
    if (!product) return;
    setSaving(true);
    try {
      const result = await updateProductAction(product.productId, {
        name: values.name,
        basePrice: values.basePrice,
        categoryId: values.categoryId || undefined,
      });
      if (result.ok) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className='flex flex-col gap-4 rounded-lg p-2'
    >
      <div className='space-y-1'>
        <Label>Tên sản phẩm</Label>
        <Input
          {...register('name')}
          placeholder='Nhập tên sản phẩm'
        />
        {errors.name && (
          <p className='text-sm text-red-500'>{errors.name.message}</p>
        )}
      </div>

      <div className='space-y-1'>
        <Label>Giá cơ bản (VNĐ)</Label>
        <Input
          type='number'
          min={0}
          {...register('basePrice')}
          placeholder='Nhập giá cơ bản'
        />
        {errors.basePrice && (
          <p className='text-sm text-red-500'>{errors.basePrice.message}</p>
        )}
      </div>

      <div className='space-y-1'>
        <Label>Danh mục</Label>
        <Controller
          control={control}
          name='categoryId'
          render={({ field }) => (
            <Select
              value={field.value ?? ''}
              onValueChange={(v) =>
                field.onChange(v === '__none' ? undefined : v)
              }
            >
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Chọn danh mục' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='__none'>Không có danh mục</SelectItem>
                {categories.map((cat) => (
                  <SelectItem
                    key={cat.categoryId}
                    value={cat.categoryId}
                  >
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <Button
        type='submit'
        disabled={saving}
        className='w-fit bg-orange-500 hover:bg-orange-600'
      >
        {saving ? 'Đang lưu...' : 'Lưu thông tin'}
      </Button>
    </form>
  );
};

export default BasicDetail;
