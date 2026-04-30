'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  fetchWishlist,
  fetchProductById,
} from '@/features/account/services/wishlist.service';
import type {
  WishlistPagination,
  WishlistProduct,
} from '@/features/account/types/wishlist.types';
import { useWishlist } from '@/features/account/context/wishlist-context';

interface FavoriteProduct {
  wishlistId: string;
  productId: string;
  product: WishlistProduct | null;
}

const PAGE_SIZE = 12;

const WishlistPage = () => {
  const { toggle, ids } = useWishlist();
  const [items, setItems] = useState<FavoriteProduct[]>([]);
  const [pagination, setPagination] = useState<WishlistPagination | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadWishlist = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const wishlistData = await fetchWishlist(page, PAGE_SIZE);
      setPagination(wishlistData.pagination);

      if (wishlistData.items) {
        const productsWithDetails = await Promise.all(
          wishlistData.items.map(async (item) => {
            const detail = await fetchProductById(item.productId);
            return {
              wishlistId: item.wishlistId,
              productId: item.productId,
              product: detail?.product ?? null,
            };
          }),
        );
        setItems(productsWithDetails);
      }
    } catch {
      toast.error('Không thể tải danh sách yêu thích');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist(currentPage);
  }, [currentPage, loadWishlist]);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    void toggle(productId);
    // Cập nhật UI local ngay lập tức
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    setRemovingId(null);
    toast.success('Đã xóa khỏi danh sách yêu thích');

    // Nếu hết item trên trang hiện tại → lùi trang
    if (items.length === 1 && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className='rounded-lg bg-white ml-4 p-6 shadow-md'>
      <h1 className='mb-6 text-2xl font-semibold'>
        Danh sách yêu thích
        {ids.size > 0 && (
          <span className='ml-2 text-base font-normal text-gray-500'>
            ({ids.size} sản phẩm)
          </span>
        )}
      </h1>

      {loading ? (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='text-primary h-8 w-8 animate-spin' />
        </div>
      ) : items.length === 0 ? (
        <div className='py-12 text-center text-gray-500'>
          <Heart className='mx-auto mb-3 h-12 w-12 text-gray-300' />
          <p className='text-lg font-medium'>Chưa có sản phẩm yêu thích</p>
          <p className='mt-1 text-sm'>
            Hãy thêm sản phẩm vào danh sách yêu thích để xem ở đây.
          </p>
          <Link
            href='/products'
            className='text-primary mt-4 inline-block text-sm font-medium hover:underline'
          >
            Khám phá sản phẩm →
          </Link>
        </div>
      ) : (
        <>
          <div className='grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4'>
            {items.map((item) => (
              <FavoriteCard
                key={item.wishlistId}
                item={item}
                removing={removingId === item.productId}
                onRemove={handleRemove}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <Pagination className='mt-6'>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    aria-disabled={currentPage <= 1}
                    className={
                      currentPage <= 1
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>

                {Array.from(
                  { length: pagination.totalPages },
                  (_, i) => i + 1,
                ).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === currentPage}
                      onClick={() => handlePageChange(page)}
                      className='cursor-pointer'
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    aria-disabled={currentPage >= (pagination?.totalPages ?? 1)}
                    className={
                      currentPage >= (pagination?.totalPages ?? 1)
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
};

interface FavoriteCardProps {
  item: FavoriteProduct;
  removing: boolean;
  onRemove: (productId: string) => void;
}

const FavoriteCard = ({ item, removing, onRemove }: FavoriteCardProps) => {
  const { product, productId } = item;

  if (!product) {
    return (
      <div className='overflow-hidden rounded-lg border bg-gray-50 p-4'>
        <p className='text-sm text-gray-400'>Sản phẩm không khả dụng</p>
      </div>
    );
  }

  const displayImage = product.images?.[0] ?? '/placeholder-product.png';
  const detailHref = `/products/${product.slug || product.productId}`;
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);

  return (
    <div className='group relative overflow-hidden rounded-lg border border-gray-100 bg-white transition-all duration-200 hover:shadow-lg'>
      <button
        type='button'
        disabled={removing}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRemove(productId);
        }}
        className='absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white'
        aria-label='Xóa khỏi yêu thích'
      >
        {removing ? (
          <Loader2 className='h-4 w-4 animate-spin text-gray-400' />
        ) : (
          <Heart className='fill-primary text-primary h-4 w-4' />
        )}
      </button>

      <Link href={detailHref}>
        <div className='relative aspect-square overflow-hidden bg-gray-50'>
          <Image
            className='h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105'
            src={displayImage}
            alt={product.name}
            fill
            sizes='(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
            unoptimized
          />
        </div>

        <div className='p-4'>
          <h3 className='group-hover:text-primary line-clamp-2 text-sm font-medium text-gray-900'>
            {product.name}
          </h3>
          <p className='text-primary mt-2 text-lg font-semibold'>
            {formatPrice(product.basePrice)}
          </p>
        </div>
      </Link>
    </div>
  );
};

export default WishlistPage;
