'use client';
import Image from 'next/image';
import React, { useState } from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import type { Product } from '../types/product.types';

interface ProductCardProps {
  product: Product;
}

const ProductCardRectangle: React.FC<ProductCardProps> = ({ product }) => {
  const [favorite, setFavorite] = useState(false);
  const displayImage = product.images?.[0] ?? '/placeholder-product.png';
  const displayPrice = product.basePrice ?? 0;
  const badgeText = product.isActive ? null : 'Inactive';

  return (
    <div className="group bg-white relative w-full h-[180px] self-start rounded-base border border-default shadow-xs">
      <div className="h-full w-full p-4 flex gap-4 items-stretch">
          {/* Image (left) */}
          <div className="w-35 h-35 flex-shrink-0 overflow-hidden rounded-base relative">
              {badgeText && (
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                aria-hidden
                className="absolute top-4 left-4 z-10 select-none rounded-full bg-[#FF786CFF] px-2 py-0.5 text-xs font-semibold text-white shadow-sm"
              >
                {badgeText}
              </button>
              )}
            <Image
              src={displayImage}
              alt={product.name}
              fill
              className="h-full w-full object-cover object-center"
              unoptimized
            />
            
          </div>
        

          {/* Info (right) */}
          
          <div className="flex-1 flex flex-col justify-between">
              <div className="flex justify-between">
                  <div>
                    <h5 className="text-lg font-semibold mb-1">{product.name}</h5>
                  
                    <div className="text-sm text-muted-foreground">360 items sold</div>
                      <div className="text-2xl font-bold text-[#FF786CFF] mt-4">${displayPrice}</div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <button
                          type="button"
                          aria-pressed={favorite}
                          onClick={(e) => {
                          e.stopPropagation();
                          setFavorite((p) => !p);
                          }}
                          className="h-8 w-8 flex items-center justify-center"
                      >
                          {favorite ? (
                            <Heart className="h-5 w-5 fill-[#FF786CFF] text-[#FF786CFF]" />
                          ) : (
                            <Heart className="h-5 w-5" />
                          )}
                      </button>

                      <button
                          className="inline-flex items-center gap-2 mt-4 text-[#FF786CFF] font-medium"
                          onClick={(e) => {
                          e.stopPropagation();
                          // add to cart action
                          }}
                      >
                            <ShoppingCart className="h-5 w-5" />
                          Add to cart
                      </button>
                    </div>
                  </div>
              </div>
      </div>
    </div>
  );
};

export default ProductCardRectangle;