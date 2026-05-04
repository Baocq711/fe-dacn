'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Product, Variant } from '@/features/product/types/product.types';
import {
  createVariantAction,
  updateVariantAction,
  deleteVariantAction,
} from '@/features/product/actions/variant.action';

const variantSchema = z.object({
  sku: z.string().min(1, 'SKU không được trống'),
  name: z.string().min(1, 'Tên biến thể không được trống'),
  price: z.coerce
    .number({ invalid_type_error: 'Giá không hợp lệ' })
    .min(0, 'Giá phải >= 0'),
  stock: z.coerce.number().min(0).optional(),
});

type VariantFormValues = z.infer<typeof variantSchema>;

interface VariantsManagementProps {
  product: Product | null;
  variants: Variant[];
  onVariantsChanged?: (variants: Variant[]) => void;
}

const VariantsManagement = ({
  product,
  variants,
  onVariantsChanged,
}: VariantsManagementProps) => {
  const [localVariants, setLocalVariants] = useState<Variant[]>(variants);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VariantFormValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: { sku: '', name: '', price: 0, stock: 0 },
  });

  const [editForm, setEditForm] = useState<VariantFormValues>({
    sku: '',
    name: '',
    price: 0,
    stock: 0,
  });

  const handleAdd = async (values: VariantFormValues) => {
    if (!product) return;
    setSaving(true);
    try {
      const result = await createVariantAction(product.productId, {
        sku: values.sku,
        name: values.name,
        price: values.price,
        stock: values.stock ?? 0,
      });
      if (result.success && result.data) {
        const newVariant: Variant = {
          variantId: result.data.variantId,
          name: values.name,
          price: values.price,
          sku: values.sku,
          images: [],
          stock: values.stock ?? 0,
        };
        const updated = [...localVariants, newVariant];
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
        reset();
        setShowAddForm(false);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (v: Variant) => {
    setEditingId(v.variantId);
    setEditForm({
      sku: v.sku ?? '',
      name: v.name,
      price: v.price,
      stock: v.stock ?? 0,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = async (variantId: string) => {
    setSaving(true);
    try {
      const result = await updateVariantAction(variantId, {
        sku: editForm.sku,
        name: editForm.name,
        price: editForm.price,
        stock: editForm.stock ?? 0,
      });
      if (result.success) {
        const updated = localVariants.map((v) =>
          v.variantId === variantId
            ? { ...v, ...editForm }
            : v,
        );
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
        setEditingId(null);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (variantId: string) => {
    setSaving(true);
    try {
      const result = await deleteVariantAction(variantId);
      if (result.success) {
        const updated = localVariants.filter((v) => v.variantId !== variantId);
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold'>Biến thể sản phẩm</h2>
        <Button
          type='button'
          size='sm'
          onClick={() => setShowAddForm((v) => !v)}
          className='bg-orange-500 hover:bg-orange-600'
        >
          <Plus className='mr-1 h-4 w-4' />
          Thêm biến thể
        </Button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit(handleAdd)}
          className='rounded-lg border bg-gray-50 p-4'
        >
          <h3 className='mb-3 font-medium'>Biến thể mới</h3>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4'>
            <div>
              <Input
                {...register('sku')}
                placeholder='SKU'
              />
              {errors.sku && (
                <p className='mt-1 text-xs text-red-500'>{errors.sku.message}</p>
              )}
            </div>
            <div>
              <Input
                {...register('name')}
                placeholder='Tên biến thể'
              />
              {errors.name && (
                <p className='mt-1 text-xs text-red-500'>{errors.name.message}</p>
              )}
            </div>
            <div>
              <Input
                type='number'
                min={0}
                {...register('price')}
                placeholder='Giá'
              />
              {errors.price && (
                <p className='mt-1 text-xs text-red-500'>{errors.price.message}</p>
              )}
            </div>
            <div>
              <Input
                type='number'
                min={0}
                {...register('stock')}
                placeholder='Tồn kho'
              />
            </div>
          </div>
          <div className='mt-3 flex gap-2'>
            <Button
              type='submit'
              size='sm'
              disabled={saving}
              className='bg-orange-500 hover:bg-orange-600'
            >
              {saving ? 'Đang lưu...' : 'Thêm'}
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => {
                setShowAddForm(false);
                reset();
              }}
            >
              Hủy
            </Button>
          </div>
        </form>
      )}

      {localVariants.length === 0 ? (
        <div className='rounded-lg border bg-gray-50 py-12 text-center text-gray-500'>
          Chưa có biến thể nào. Nhấn &ldquo;Thêm biến thể&rdquo; để bắt đầu.
        </div>
      ) : (
        <div className='overflow-x-auto rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Giá</TableHead>
                <TableHead>Tồn kho</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className='text-right'>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {localVariants.map((variant) => (
                <TableRow key={variant.variantId}>
                  {editingId === variant.variantId ? (
                    <>
                      <TableCell>
                        <Input
                          value={editForm.sku}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, sku: e.target.value }))
                          }
                          className='h-8'
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, name: e.target.value }))
                          }
                          className='h-8'
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type='number'
                          min={0}
                          value={editForm.price}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              price: Number(e.target.value),
                            }))
                          }
                          className='h-8'
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type='number'
                          min={0}
                          value={editForm.stock ?? 0}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              stock: Number(e.target.value),
                            }))
                          }
                          className='h-8'
                        />
                      </TableCell>
                      <TableCell>
                        <Badge variant='secondary'>Đang sửa</Badge>
                      </TableCell>
                      <TableCell className='text-right'>
                        <div className='flex justify-end gap-1'>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            disabled={saving}
                            onClick={() => handleUpdate(variant.variantId)}
                            className='h-7 w-7 text-green-600 hover:text-green-700'
                          >
                            <Check className='h-4 w-4' />
                          </Button>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            onClick={cancelEdit}
                            className='h-7 w-7 text-gray-500'
                          >
                            <X className='h-4 w-4' />
                          </Button>
                        </div>
                      </TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell className='font-mono text-sm'>
                        {variant.sku ?? '-'}
                      </TableCell>
                      <TableCell>{variant.name}</TableCell>
                      <TableCell>
                        {variant.price.toLocaleString('vi-VN')}đ
                      </TableCell>
                      <TableCell>{variant.stock ?? 0}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            variant.isActive === false
                              ? 'destructive'
                              : 'default'
                          }
                        >
                          {variant.isActive === false
                            ? 'Ẩn'
                            : 'Hoạt động'}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right'>
                        <div className='flex justify-end gap-1'>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            onClick={() => startEdit(variant)}
                            className='h-7 w-7 text-blue-600 hover:text-blue-700'
                          >
                            <Pencil className='h-4 w-4' />
                          </Button>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            disabled={saving}
                            onClick={() => handleDelete(variant.variantId)}
                            className='h-7 w-7 text-red-500 hover:text-red-600'
                          >
                            <Trash2 className='h-4 w-4' />
                          </Button>
                        </div>
                      </TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default VariantsManagement;
