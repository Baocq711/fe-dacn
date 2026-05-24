'use client';

import { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  combinationKey,
  generateAttributeCombinations,
} from '@/features/product/lib/attribute-groups';
import VariantMediaUploader from './variant-media-uploader';

export interface VariantInputs {
  price: number;
  stock: number;
  images: string[];
}

interface VariantsDraftFormProps {
  productAttributes: Record<string, string>;
  basePrice: number;
  value: Record<string, VariantInputs>;
  onChange: (next: Record<string, VariantInputs>) => void;
}

function getInputs(
  value: Record<string, VariantInputs>,
  key: string,
  basePrice: number,
): VariantInputs {
  return value[key] ?? { price: basePrice, stock: 0, images: [] };
}

export default function VariantsDraftForm({
  productAttributes,
  basePrice,
  value,
  onChange,
}: VariantsDraftFormProps) {
  const combinations = useMemo(
    () => generateAttributeCombinations(productAttributes),
    [productAttributes],
  );

  if (combinations.length === 0) return null;

  const patch = (key: string, partial: Partial<VariantInputs>) => {
    const current = getInputs(value, key, basePrice);
    onChange({ ...value, [key]: { ...current, ...partial } });
  };

  return (
    <div className='mt-6 flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='flex items-center gap-2 font-medium'>
        Biến thể
        <CheckCircle2 className='size-6 text-green-600' />
        <span className='text-xs font-normal text-gray-400'>
          ({combinations.length} biến thể)
        </span>
      </div>

      {combinations.map((combo) => {
        const key = combinationKey(combo);
        const inputs = getInputs(value, key, basePrice);
        const label = Object.values(combo).join(' · ');

        return (
          <div
            key={key}
            className='space-y-4 rounded-md border border-gray-200 p-4'
          >
            <h3 className='text-sm font-semibold text-gray-700'>{label}</h3>

            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <div>
                <Label className='mb-1 text-xs text-gray-500'>Giá</Label>
                <Input
                  type='number'
                  min={0}
                  value={inputs.price}
                  onChange={(e) =>
                    patch(key, { price: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label className='mb-1 text-xs text-gray-500'>Tồn kho</Label>
                <Input
                  type='number'
                  min={0}
                  value={inputs.stock}
                  onChange={(e) =>
                    patch(key, { stock: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <VariantMediaUploader
              value={inputs.images}
              onChange={(urls) => patch(key, { images: urls })}
            />
          </div>
        );
      })}
    </div>
  );
}
