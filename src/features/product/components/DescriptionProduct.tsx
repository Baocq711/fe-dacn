'use client';
import * as React from 'react';
import { toast } from 'sonner';
import RichTextEditor from '@/components/ui/rich-text-editor';
import { Button } from '@/components/ui/button';
import type { Product } from '@/features/product/types/product.types';
import { updateProductAction } from '@/features/product/actions/update-product.action';

interface DescriptionProductProps {
  product: Product | null;
}

const DescriptionProduct = ({ product }: DescriptionProductProps) => {
  const [value, setValue] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (product) {
      setValue(product.description ?? '');
    }
  }, [product]);

  const handleSave = async () => {
    if (!product) return;
    setSaving(true);
    try {
      const result = await updateProductAction(product.productId, {
        description: value,
      });
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='flex h-auto flex-col gap-4'>
      <RichTextEditor
        className='h-full w-full whitespace-pre-line'
        value={value}
        onChange={setValue}
      />
      <Button
        type='button'
        onClick={handleSave}
        disabled={saving}
        className='w-fit bg-orange-500 hover:bg-orange-600'
      >
        {saving ? 'Đang lưu...' : 'Lưu mô tả'}
      </Button>
    </div>
  );
};

export default DescriptionProduct;
