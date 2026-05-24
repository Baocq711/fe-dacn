'use client';

import { useMemo } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { deriveGroupsFromAttributes } from '@/features/product/lib/attribute-groups';
import VariantMediaUploader from './variant-media-uploader';

export interface DraftVariant {
  tempId: string;
  sku?: string;
  name?: string;
  price: number;
  stock?: number;
  images: string[];
  attributes: Record<string, string>;
}

interface VariantsDraftFormProps {
  value: DraftVariant[];
  onChange: (next: DraftVariant[]) => void;
  productAttributes: Record<string, string>;
}

function createEmptyVariant(): DraftVariant {
  return {
    tempId:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sku: '',
    name: '',
    price: 0,
    stock: 0,
    images: [],
    attributes: {},
  };
}

export default function VariantsDraftForm({
  value,
  onChange,
  productAttributes,
}: VariantsDraftFormProps) {
  const attributeGroups = useMemo(
    () => deriveGroupsFromAttributes(productAttributes),
    [productAttributes],
  );

  const updateAt = (tempId: string, patch: Partial<DraftVariant>) => {
    onChange(
      value.map((v) => (v.tempId === tempId ? { ...v, ...patch } : v)),
    );
  };

  const updateAttributeAt = (tempId: string, key: string, val: string) => {
    onChange(
      value.map((v) =>
        v.tempId === tempId
          ? { ...v, attributes: { ...v.attributes, [key]: val } }
          : v,
      ),
    );
  };

  const removeAt = (tempId: string) => {
    onChange(value.filter((v) => v.tempId !== tempId));
  };

  const addVariant = () => {
    onChange([...value, createEmptyVariant()]);
  };

  return (
    <div className='mt-6 flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Biến thể
          {value.length > 0 && (
            <CheckCircle2 className='size-6 text-green-600' />
          )}
          <span className='text-xs font-normal text-gray-400'>
            ({value.length} biến thể)
          </span>
        </div>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={addVariant}
        >
          <Plus className='mr-1 size-4' />
          Thêm biến thể
        </Button>
      </div>

      {value.length === 0 && (
        <div className='rounded-md border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500'>
          Chưa có biến thể nào. Bấm &quot;Thêm biến thể&quot; để bắt đầu.
        </div>
      )}

      {value.map((variant, idx) => (
        <div
          key={variant.tempId}
          className='space-y-4 rounded-md border border-gray-200 p-4'
        >
          <div className='flex items-center justify-between'>
            <h3 className='text-sm font-semibold text-gray-700'>
              Biến thể #{idx + 1}
            </h3>
            <button
              type='button'
              onClick={() => removeAt(variant.tempId)}
              className='rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500'
              title='Xóa biến thể'
            >
              <Trash2 className='size-4' />
            </button>
          </div>

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div>
              <Label className='mb-1 text-xs text-gray-500'>SKU</Label>
              <Input
                value={variant.sku ?? ''}
                onChange={(e) =>
                  updateAt(variant.tempId, { sku: e.target.value })
                }
                placeholder='SKU-auto'
              />
            </div>
            <div>
              <Label className='mb-1 text-xs text-gray-500'>
                Tên biến thể
              </Label>
              <Input
                value={variant.name ?? ''}
                onChange={(e) =>
                  updateAt(variant.tempId, { name: e.target.value })
                }
                placeholder='Tên (để trống sẽ dùng tên sản phẩm)'
              />
            </div>
            <div>
              <Label className='mb-1 text-xs text-gray-500'>Giá</Label>
              <Input
                type='number'
                min={0}
                value={variant.price}
                onChange={(e) =>
                  updateAt(variant.tempId, {
                    price: Number(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <Label className='mb-1 text-xs text-gray-500'>Tồn kho</Label>
              <Input
                type='number'
                min={0}
                value={variant.stock ?? 0}
                onChange={(e) =>
                  updateAt(variant.tempId, {
                    stock: Number(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          {attributeGroups.length > 0 && (
            <div>
              <Label className='mb-2 block text-xs text-gray-500'>
                Tùy chọn thuộc tính
              </Label>
              <div className='flex flex-wrap gap-2'>
                {attributeGroups.map((g) => (
                  <Select
                    key={g.name}
                    value={variant.attributes[g.name] || undefined}
                    onValueChange={(val) =>
                      updateAttributeAt(variant.tempId, g.name, val)
                    }
                  >
                    <SelectTrigger className='w-36'>
                      <SelectValue placeholder={`Chọn ${g.name}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {g.values.map((v) => (
                        <SelectItem
                          key={v}
                          value={v}
                        >
                          {v}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ))}
              </div>
            </div>
          )}

          <VariantMediaUploader
            value={variant.images}
            onChange={(urls) => updateAt(variant.tempId, { images: urls })}
          />
        </div>
      ))}

      {value.length > 0 && (
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={addVariant}
          className='self-start'
        >
          <Plus className='mr-1 size-4' />
          Thêm biến thể khác
        </Button>
      )}
    </div>
  );
}
