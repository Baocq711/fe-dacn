'use client';

import { useState, useMemo, useEffect, useCallback, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import {
  Star,
  ChevronRight,
  Minus,
  Plus,
  Loader2,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { notFound } from 'next/navigation';
import type {
  Product,
  Variant,
  Category,
} from '@/features/product/types/product.types';
import type {
  Review,
  ReviewStats,
} from '@/features/product/types/review.types';
import { fetchProductBySlug } from '@/features/product/services/product.service';
import {
  fetchReviewsByProduct,
  fetchReviewStats,
} from '@/features/product/services/review.service';
import WishlistButton from '@/features/product/components/wishlist-button';
import VirtualTryOnTrigger from '@/features/product/components/VirtualTryOnTrigger';
import { useCart } from '@/features/cart/context/cart-context';
import { toast } from 'sonner';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    price,
  );

const RatingStars = ({ rating }: { rating: number }) => {
  return (
    <div className='flex items-center gap-0.5'>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < Math.floor(rating)
              ? 'fill-amber-400 text-amber-400'
              : i < rating
                ? 'fill-amber-400/50 text-amber-400'
                : 'fill-gray-200 text-gray-200'
          }`}
        />
      ))}
    </div>
  );
};

const ProductDetailPage = ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = use(params);
  const router = useRouter();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewSort, setReviewSort] = useState<'recent' | 'rated'>('recent');

  // Tải dữ liệu sản phẩm từ API
  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProductBySlug(slug);
      if (!data) {
        setProduct(null);
        setIsLoading(false);
        return;
      }
      setProduct(data.product);
      setVariants(data.variants ?? []);
      setCategory(data.category ?? null);

      // Tải reviews và stats song song — lỗi review không ảnh hưởng trang sản phẩm
      try {
        const [reviewData, statsData] = await Promise.all([
          fetchReviewsByProduct(data.product.productId),
          fetchReviewStats(data.product.productId),
        ]);
        setReviews(reviewData.reviews);
        setStats(statsData);
      } catch {
        setReviews([]);
        setStats(null);
      }
    } catch {
      setError('Không thể tải thông tin sản phẩm. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const selectedVariant: Variant | undefined = useMemo(
    () =>
      variants.find((v) => v.variantId === selectedVariantId) ?? variants[0],
    [variants, selectedVariantId],
  );

  const clothImageUrl =
    (selectedVariant?.images ?? [])[selectedImageIdx] ??
    product?.images?.[0] ??
    '';

  const displayPrice = selectedVariant?.price ?? product?.basePrice ?? 0;

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (reviewSort === 'rated') {
      copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else {
      copy.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );
    }
    return copy;
  }, [reviews, reviewSort]);

  if (isLoading) {
    return (
      <main className='container mx-auto px-4 py-8'>
        <div className='flex items-center justify-center py-20'>
          <Loader2 className='text-primary h-8 w-8 animate-spin' />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className='container mx-auto px-4 py-8'>
        <div className='flex flex-col items-center justify-center py-20'>
          <p className='text-red-500'>{error}</p>
          <Button
            variant='outline'
            className='mt-4'
            onClick={loadProduct}
          >
            Thử lại
          </Button>
        </div>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <main className='container mx-auto px-4 py-8'>
      {/* Breadcrumb */}
      <nav
        className='mb-6 text-sm'
        aria-label='Breadcrumb'
      >
        <ol className='flex items-center gap-1 text-gray-500'>
          <li>
            <Link
              href='/'
              className='hover:text-primary transition-colors'
            >
              Home
            </Link>
          </li>
          <li>
            <ChevronRight className='h-3.5 w-3.5' />
          </li>
          <li>
            <Link
              href='/products'
              className='hover:text-primary transition-colors'
            >
              Products
            </Link>
          </li>
          {category && (
            <>
              <li>
                <ChevronRight className='h-3.5 w-3.5' />
              </li>
              <li>
                <Link
                  href={`/products?category=${category.slug}`}
                  className='hover:text-primary transition-colors'
                >
                  {category.name}
                </Link>
              </li>
            </>
          )}
          <li>
            <ChevronRight className='h-3.5 w-3.5' />
          </li>
          <li className='max-w-50 truncate text-gray-900'>{product.name}</li>
        </ol>
      </nav>

      {/* Product section */}
      <div className='grid gap-8 lg:grid-cols-2'>
        {/* Gallery */}
        <div className='flex flex-col-reverse gap-4 md:flex-row'>
          {/* Thumbnails - vertical on desktop, horizontal on mobile */}
          <div className='flex gap-2 md:w-20 md:flex-col'>
            <Carousel
              opts={{ align: 'start', dragFree: true, loop: true }}
              orientation='vertical'
              className='hidden w-full md:block'
            >
              <CarouselContent className='flex h-125 flex-col gap-2'>
                {(selectedVariant?.images ?? []).map((img, index) => (
                  <CarouselItem
                    key={index}
                    className='basis-auto'
                  >
                    <button
                      onClick={() => setSelectedImageIdx(index)}
                      className={`relative h-20 w-20 overflow-hidden rounded-lg border-2 transition-all ${
                        index === selectedImageIdx
                          ? 'border-primary'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`Product ${index + 1}`}
                        fill
                        className='object-cover'
                        unoptimized
                      />
                    </button>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {(selectedVariant?.images ?? []).length > 5 && (
                <>
                  <CarouselPrevious className='top-0' />
                  <CarouselNext className='bottom-0' />
                </>
              )}
            </Carousel>

            {/* Horizontal thumbnails on mobile */}
            <div className='flex gap-2 overflow-x-auto md:hidden'>
              {(selectedVariant?.images ?? []).map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIdx(index)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    index === selectedImageIdx
                      ? 'border-primary'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Product ${index + 1}`}
                    fill
                    className='object-cover'
                    unoptimized
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Main image */}
          <div className='flex-1'>
            <Card className='relative aspect-square w-full overflow-hidden rounded-xl border border-gray-100'>
              <CardContent className='relative h-full w-full p-0'>
                <Image
                  src={
                    (selectedVariant?.images ?? [])[selectedImageIdx] ||
                    '/placeholder-product.png'
                  }
                  alt={product.name}
                  fill
                  className='object-cover'
                  unoptimized
                />
              </CardContent>
              {product && (
                <WishlistButton
                  productId={product.productId}
                  className='absolute top-4 right-4'
                />
              )}
              {product && (
                <VirtualTryOnTrigger
                  variant='icon'
                  productName={product.name}
                  clothImageUrl={clothImageUrl}
                  slug={slug}
                />
              )}
            </Card>
          </div>
        </div>

        {/* Product info */}
        <div className='flex flex-col'>
          <h1 className='text-2xl font-semibold text-gray-900 lg:text-3xl'>
            {product.name}
          </h1>

          <div className='mt-2 text-sm text-gray-400'>
            SKU: {product.productId?.slice(0, 8).toUpperCase()}
          </div>

          {stats && (
            <div className='mt-3 flex items-center gap-2'>
              <RatingStars rating={stats.averageRating} />
              <span className='text-sm text-gray-500'>
                {stats.averageRating.toFixed(1)} ({stats.totalReviews} reviews)
              </span>
            </div>
          )}

          <div className='mt-4'>
            <span className='text-primary text-3xl font-bold'>
              {formatPrice(displayPrice)}
            </span>
          </div>

          {/* Variants */}
          {variants.length > 0 && (
            <div className='mt-6'>
              <div className='text-sm font-medium text-gray-700'>
                Biến thể:{' '}
                <span className='text-gray-900'>
                  {selectedVariant?.name ?? 'Select'}
                </span>
              </div>
              <Select
                value={selectedVariant?.variantId ?? ''}
                onValueChange={(value) => {
                  setSelectedVariantId(value);
                  setSelectedImageIdx(0);
                }}
              >
                <SelectTrigger className='mt-2 w-full sm:w-[320px]'>
                  <SelectValue placeholder='Select variant' />
                </SelectTrigger>
                <SelectContent>
                  {variants.map((v) => (
                    <SelectItem
                      key={v.variantId}
                      value={v.variantId}
                    >
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Quantity */}
          <div className='mt-6'>
            <div className='text-sm font-medium text-gray-700'>Số lượng</div>
            <div className='mt-2 flex items-center'>
              <div className='flex items-center rounded-lg border border-gray-200'>
                <button
                  className='flex h-10 w-10 items-center justify-center text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-40'
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className='h-4 w-4' />
                </button>
                <div className='flex h-10 w-12 items-center justify-center border-x border-gray-200 text-sm font-medium'>
                  {quantity}
                </div>
                <button
                  className='flex h-10 w-10 items-center justify-center text-gray-500 transition-colors hover:bg-gray-50'
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <Plus className='h-4 w-4' />
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className='mt-8 flex flex-col gap-3'>
            <VirtualTryOnTrigger
              variant='button'
              productName={product.name}
              clothImageUrl={clothImageUrl}
              slug={slug}
            />
            <div className='flex flex-col gap-3 sm:flex-row'>
              <Button
                variant='outline'
                className='border-primary text-primary hover:bg-primary/5 h-12 flex-1 rounded-full'
                onClick={() => {
                  if (!product || !selectedVariant) return;
                  addItem(
                    product.productId,
                    selectedVariant.variantId,
                    quantity,
                    product,
                    selectedVariant,
                  );
                  toast.success('Đã thêm vào giỏ hàng', {
                    position: 'bottom-left',
                  });
                }}
              >
                Thêm vào giỏ hàng
              </Button>
              <Button
                className='h-12 flex-1 rounded-full'
                onClick={() => router.push('/checkout')}
              >
                Mua ngay
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <section className='mt-12 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm'>
        <div className='border-b border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6'>
          <div className='flex items-center gap-3'>
           
            <div>
              <h2 className='text-lg font-semibold text-gray-900'>
                Mô tả sản phẩm
              </h2>
          
            </div>
          </div>
        </div>

        <div className='grid gap-6 p-5 sm:p-6 lg:grid-cols-[220px_1fr]'>
          

          <div className='relative'>
            <div className='bg-primary absolute top-0 left-0 h-full w-1 rounded-full' />
            <p className='pl-5 text-sm leading-7 whitespace-pre-line text-gray-600 sm:text-base sm:leading-8'>
              {product.description || 'Chưa có mô tả cho sản phẩm này.'}
            </p>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <div className='my-12'>
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-gray-900'>
            Đánh giá của khách hàng
            {stats && (
              <span className='ml-2 text-sm font-normal text-gray-400'>
                ({stats.totalReviews})
              </span>
            )}
          </h2>
        </div>

        {/* Stats summary */}
        {stats && stats.totalReviews > 0 && (
          <div className='mt-4 flex items-center gap-4 rounded-lg bg-gray-50 p-4'>
            <div className='text-center'>
              <div className='text-3xl font-bold text-gray-900'>
                {stats.averageRating.toFixed(1)}
              </div>
              <RatingStars rating={stats.averageRating} />
              <div className='mt-1 text-xs text-gray-500'>
                {stats.totalReviews} đánh giá
              </div>
            </div>
          </div>
        )}

        {/* Sort tabs */}
        <div className='mt-6 inline-flex rounded-lg bg-gray-100 p-1'>
          <button
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              reviewSort === 'recent'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setReviewSort('recent')}
          >
            Mới nhất
          </button>
          <button
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              reviewSort === 'rated'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setReviewSort('rated')}
          >
            Đánh giá cao nhất
          </button>
        </div>

        {/* Review list */}
        <div className='mt-6 divide-y divide-gray-100'>
          {sortedReviews.length === 0 ? (
            <p className='py-12 text-center text-sm text-gray-400'>
              Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản phẩm này!
            </p>
          ) : (
            sortedReviews.map((review) => (
              <div
                key={review.reviewId}
                className='py-5'
              >
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-600'>
                      {review.userId.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className='text-sm font-medium text-gray-900'>
                        User {review.userId.slice(0, 6)}
                      </div>
                      <div className='text-xs text-gray-400'>
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              'en-US',
                              {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              },
                            )
                          : ''}
                      </div>
                    </div>
                  </div>
                  <RatingStars rating={review.rating ?? 0} />
                </div>
                {review.comment && (
                  <p className='mt-3 text-sm leading-relaxed text-gray-600'>
                    {review.comment}
                  </p>
                )}
                {review.images && review.images.length > 0 && (
                  <div className='mt-3 flex gap-2'>
                    {review.images.map((img, i) => (
                      <Image
                        key={i}
                        src={img}
                        alt={`Review media ${i + 1}`}
                        width={72}
                        height={72}
                        className='h-18 w-18 rounded-lg object-cover'
                        unoptimized
                      />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className='mt-4 border-t pt-4 text-xs text-gray-400'>
          Tất cả đánh giá đều được kiểm duyệt theo chính sách của chúng tôi.
        </div>
      </div>
    </main>
  );
};

export default ProductDetailPage;
