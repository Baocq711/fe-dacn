'use client';

import { Heart } from 'lucide-react';
import { useWishlist } from '@/features/account/context/wishlist-context';

interface WishlistButtonProps {
  productId: string;
  /** Kích thước icon */
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Nút bấm toggle yêu thích – dùng được ở mọi nơi (card, detail, …).
 */
const WishlistButton = ({
  productId,
  size = 'md',
  className = '',
}: WishlistButtonProps) => {
  const { has, toggle } = useWishlist();
  const active = has(productId);

  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const btnSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <button
      type='button'
      aria-label={active ? 'Xoá khỏi yêu thích' : 'Thêm vào yêu thích'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      className={`flex items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white ${btnSize} ${className}`}
    >
      <Heart
        className={`${iconSize} transition-colors ${
          active ? 'fill-primary text-primary' : 'text-gray-400'
        }`}
      />
    </button>
  );
};

export default WishlistButton;
