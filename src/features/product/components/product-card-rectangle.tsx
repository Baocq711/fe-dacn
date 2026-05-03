'use client';
import Image from 'next/image';
import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import type { Product } from '../types/product.types';
import { Button } from '@/components/ui/button';
import VariantQuickAddDialog from '@/features/product/components/variant-quick-add-dialog';

interface ProductCardProps {
  product: Product;
}

const ProductCardRectangle: React.FC<ProductCardProps> = ({ product }) => {
  const [favorite, setFavorite] = useState(false);
  const displayImage = product.images?.[0] ?? '/placeholder-product.png';
  const displayPrice = product.basePrice ?? 0;
  const badgeText = product.isActive ? null : 'Inactive';

  return (
    <div className='group rounded-base border-default relative h-[180px] w-full self-start border bg-white shadow-xs'>
      <div className='flex h-full w-full items-stretch gap-4 p-4'>
        {/* Image (left) */}
        <div className='rounded-base relative h-35 w-35 flex-shrink-0 overflow-hidden'>
          {badgeText && (
            <button
              type='button'
              onClick={(e) => e.stopPropagation()}
              aria-hidden
              className='absolute top-4 left-4 z-10 rounded-full bg-[#FF786CFF] px-2 py-0.5 text-xs font-semibold text-white shadow-sm select-none'
            >
              {badgeText}
            </button>
          )}
          <Image
            src={displayImage}
            alt={product.name}
            fill
            className='h-full w-full object-cover object-center'
            unoptimized
          />
        </div>

        {/* Info (right) */}

        <div className='flex flex-1 flex-col justify-between'>
          <div className='flex justify-between'>
            <div>
              <h5 className='mb-1 text-lg font-semibold'>{product.name}</h5>

              <div className='text-muted-foreground text-sm'>
                360 items sold
              </div>
              <div className='mt-4 text-2xl font-bold text-[#FF786CFF]'>
                ${displayPrice}
              </div>
            </div>

            <div className='flex flex-col items-end gap-3'>
              <Button
                type='button'
                aria-pressed={favorite}
                onClick={(e) => {
                  e.stopPropagation();
                  setFavorite((p) => !p);
                }}
                className='flex h-8 w-8 items-center justify-center border-none bg-transparent text-[#FF786CFF] shadow-none hover:border-none hover:bg-transparent hover:text-[#FF786CFF]/70'
              >
                {favorite ? (
                  <Heart className='h-5 w-5 fill-[#FF786CFF] text-[#FF786CFF]' />
                ) : (
                  <Heart className='h-5 w-5' />
                )}
              </Button>

              <VariantQuickAddDialog
                product={product}
                buttonProps={{
                  variant: 'outline',
                  className:
                    'mt-4 bg-transparent border-none shadow-none inline-flex items-center gap-2 font-medium text-[#FF786CFF] hover:text-[#FF786CFF]/70 hover:border-none hover:bg-transparent hover:underline',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCardRectangle;
