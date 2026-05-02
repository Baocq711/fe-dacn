'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { Product } from '../types/product.types';
import { useWishlist } from '@/features/account/context/wishlist-context';
import { Button } from '@/components/ui/button';
import VariantQuickAddDialog from '@/features/product/components/variant-quick-add-dialog';

interface ProductCardProps {
  product: Product;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
};

const ProductCardSquare = ({ product }: ProductCardProps) => {
  const { has, toggle } = useWishlist();
  const favorite = has(product.productId);

  const displayPrice = product.basePrice ?? 0;
  const displayImage = product.images?.[0] ?? '/placeholder-product.png';
  const detailHref = `/products/${product.slug || product.productId}`;

  return (
    <Link
      href={detailHref}
      className='group block'
    >
      <div className='relative overflow-hidden rounded-lg border border-gray-100 bg-white transition-all duration-200 hover:shadow-lg'>
        {/* Image */}
        <div className='relative aspect-square overflow-hidden bg-gray-50'>
          <Image
            className='h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105'
            src={displayImage}
            alt={product.name}
            fill
            sizes='(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
            unoptimized
          />

          {/* Favorite button */}
          <Button
            type='button'
            aria-pressed={favorite}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle(product.productId);
            }}
            className='absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white'
          >
            <Heart
              className={`h-4 w-4 ${
                favorite ? 'fill-primary text-primary' : 'text-gray-400'
              }`}
            />
          </Button>
        </div>

        {/* Info */}
        <div className='mt-3 flex flex-col justify-between p-3'>
          <h3 className='text-sm font-medium text-gray-900'>{product.name}</h3>
          <div className='mt-1 flex flex-row items-center justify-between gap-2'>
            <p className='text-primary text-lg font-semibold'>
              {formatPrice(displayPrice)}
            </p>

            <VariantQuickAddDialog
              product={product}
              buttonProps={{
                variant: 'ghost',
                size: 'sm',
                className:
                  'inline-flex items-center gap-2 px-0 font-medium text-[#FF786CFF] hover:bg-transparent hover:underline',
              }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCardSquare;
