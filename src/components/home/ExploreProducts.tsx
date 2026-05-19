'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ArrowRight, Star } from 'lucide-react';
import { useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { clientApi } from '@/lib/api/client';
import type {
  Category,
  CategoryListResponse,
  Product,
  ProductListResponse,
} from '@/features/product/types/product.types';

const fallbackCategories = [
  'Áo nữ',
  'Quần nữ',
  'Áo khoác',
  'Thể thao',
  'Áo nam',
  'Đầm nữ',
];

const fallbackProducts: Product[] = [
  {
    productId: '1',
    name: 'Men Shoes',
    slug: 'men-shoes',
    basePrice: 70,
    images: ['/pexels-photo-3419692.jpeg'],
  },
  {
    productId: '2',
    name: 'Velvet Shoes',
    slug: 'velvet-shoes',
    basePrice: 200,
    images: ['/pexels-photo-4723162.jpeg'],
  },
  {
    productId: '3',
    name: 'Women Sweater',
    slug: 'women-sweater',
    basePrice: 60,
    images: ['/a703dbd6-0ed2-4d7b-aed1-680011479411.png'],
  },
  {
    productId: '4',
    name: 'Beige Handbag',
    slug: 'beige-handbag',
    basePrice: 220,
    images: ['/02e4d3b0-9ff6-4aa3-84c0-b58362093a64.png'],
  },
  {
    productId: '5',
    name: 'Classic Glasses',
    slug: 'classic-glasses',
    basePrice: 60,
    images: ['/55d4eb28-3eab-4324-8f3e-72acd289b75d.png'],
  },
  {
    productId: '6',
    name: 'Pink Dress',
    slug: 'pink-dress',
    basePrice: 160,
    images: ['/f7fa6bd2-d33d-44ca-8a49-ca3c4253cf48.png'],
  },
  {
    productId: '7',
    name: 'Men Sweater',
    slug: 'men-sweater',
    basePrice: 60,
    images: ['/pexels-photo-1894263.jpeg'],
  },
];

function Rating() {
  return (
    <div className='flex items-center gap-0.5 text-amber-400'>
      {[...Array(5)].map((_, index) => (
        <Star
          key={index}
          className='h-3.5 w-3.5 fill-current'
        />
      ))}
    </div>
  );
}

export default function ExploreProducts() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesResponse = await clientApi<CategoryListResponse>('/api/v1/categories', {
          query: { limit: 6 },
        });

        if (categoriesResponse.data?.categories?.length) {
          setCategories(categoriesResponse.data.categories.slice(0, 6));
        } else {
          // Fallback categories
          setCategories(fallbackCategories.map((name, index) => ({
            categoryId: (index + 1).toString(),
            name,
            slug: name.toLowerCase().replace(/\s+/g, '-'),
          })));
        }
      } catch {
        // Use fallback data
        setCategories(fallbackCategories.map((name, index) => ({
          categoryId: (index + 1).toString(),
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
        })));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch products when category changes
  useEffect(() => {
    const fetchProducts = async () => {
      if (categories.length === 0) return;

      setIsLoadingProducts(true);
      try {
        const selectedCategory = categories[selectedCategoryIndex];

        if (!selectedCategory) {
          setProducts(fallbackProducts);
          return;
        }

        // Fetch products for specific category
        const productsResponse = await clientApi<ProductListResponse>('/api/v1/products', {
          query: { categoryId: selectedCategory.categoryId, limit: 6 },
        });

        if (productsResponse.data?.products?.length) {
          setProducts(productsResponse.data.products);
        } else {
          // Use fallback if no products found
          setProducts(fallbackProducts.slice(0, 6));
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        // Use fallback on error
        setProducts(fallbackProducts.slice(0, 6));
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [categories, selectedCategoryIndex]);

  if (isLoading) {
    return (
      <section className='mx-auto max-w-6xl px-4 py-8'>
        <div className='mb-6 text-center'>
          <h2 className='text-2xl font-bold tracking-tight text-gray-900 md:text-3xl'>
            Khám phá sản phẩm mới
          </h2>
        </div>
        <div className='flex items-center justify-center py-20'>
          <div className='text-center'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4'></div>
            <p className='text-gray-500'>Đang tải...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className='mx-auto max-w-6xl px-4 py-8'>
      <div className='mb-6 text-center'>
        <h2 className='text-2xl font-bold tracking-tight text-gray-900 md:text-3xl'>
          Khám phá sản phẩm mới
        </h2>
      </div>

      <div className='mb-6 flex items-center justify-center gap-4 overflow-x-auto pb-1 text-sm text-gray-500'>
        {categories.map((category, index) => {
          const active = index === selectedCategoryIndex;
          return (
            <button
              key={category.categoryId}
              type='button'
              onClick={() => setSelectedCategoryIndex(index)}
              className={`relative px-2 py-1 whitespace-nowrap transition-colors ${
                active ? 'text-primary' : 'hover:text-gray-900'
              }`}
            >
              {category.name}
              {active && (
                <span className='bg-primary absolute inset-x-1 -bottom-1 h-0.5 rounded-full' />
              )}
            </button>
          );
        })}
      </div>

      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <div className='relative overflow-hidden rounded-xl bg-[#ff7a70] p-5 text-white shadow-sm xl:row-span-2'>
          <div className='relative z-10 flex h-full min-h-[320px] flex-col justify-between'>
            <div>
              <h3 className='max-w-[180px] text-3xl leading-tight font-extrabold'>
                Top sản phẩm bán chạy
              </h3>
              <Button
                asChild
                size='sm'
                className='mt-4 rounded-full bg-white px-4 text-sm font-semibold text-gray-900 hover:bg-white/90'
              >
                <Link href='/products'>
                  Mua ngay
                  <ArrowRight className='ml-2 h-4 w-4' />
                </Link>
              </Button>
            </div>

            <div className='relative mx-auto h-40 w-full max-w-[230px]'>
              <Image
                src='/pexels-photo-1894263.jpeg'
                alt='Top sellers'
                fill
                className='object-contain object-bottom'
                sizes='(max-width: 1280px) 100vw, 230px'
              />
            </div>
          </div>
        </div>

        {isLoadingProducts ? (
          <>
            {Array.from({ length: 3 }).map((_, index) => (
              <article
                key={index}
                className='group overflow-hidden rounded-xl bg-white shadow-[0_1px_12px_rgba(15,23,42,0.04)]'
              >
                <div className='relative flex min-h-[260px] items-center justify-center bg-gray-50 p-6'>
                  <div className='h-36 w-full animate-pulse rounded bg-gray-200'></div>
                </div>
                <div className='space-y-2 px-4 py-4'>
                  <div className='h-4 w-3/4 animate-pulse rounded bg-gray-200'></div>
                  <div className='h-4 w-1/2 animate-pulse rounded bg-gray-200'></div>
                  <div className='flex items-center justify-between gap-3'>
                    <div className='h-4 w-16 animate-pulse rounded bg-gray-200'></div>
                    <div className='h-4 w-20 animate-pulse rounded bg-gray-200'></div>
                  </div>
                </div>
              </article>
            ))}
          </>
        ) : products.length > 0 ? (
          products.map((product) => (
            <article
              key={product.productId}
              className='group overflow-hidden rounded-xl bg-white shadow-[0_1px_12px_rgba(15,23,42,0.04)] transition-transform duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]'
            >
              <div className='relative flex min-h-[260px] items-center justify-center bg-gray-50 p-6'>
                <button
                  type='button'
                  aria-label={`Add ${product.name} to wishlist`}
                  className='hover:text-primary absolute top-4 right-4 rounded-full text-gray-400 transition-colors'
                >
                  <Heart className='h-5 w-5' />
                </button>
                <div className='relative h-36 w-full'>
                  <Image
                    src={product.images[0] || '/placeholder-product.png'}
                    alt={product.name}
                    fill
                    className='object-contain'
                    sizes='(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw'
                  />
                </div>
              </div>

              <div className='space-y-2 px-4 py-4'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900'>
                    {product.name}
                  </h3>
                  <p className='text-sm font-semibold text-[#ff7a70]'>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.basePrice)}
                  </p>
                </div>

                <div className='flex items-center justify-between gap-3'>
                  <Rating />
                  <span className='text-xs text-gray-400'>360 items sold</span>
                </div>
              </div>
            </article>
          ))
        ) : (
          <>
            <div className='col-span-3 flex items-center justify-center py-20'>
              <div className='text-center'>
                <div className='text-6xl mb-4'>🛍️</div>
                <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                  Chưa có sản phẩm
                </h3>
                <p className='text-gray-500 mb-4'>
                  Danh mục này chưa có sản phẩm nào. Hãy chọn danh mục khác.
                </p>
                <Button
                  onClick={() => setSelectedCategoryIndex(0)}
                  variant='outline'
                >
                  Xem tất cả sản phẩm
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className='mt-8 text-center'>
        <Link
          href='/products'
          className='text-primary hover:text-primary/80 inline-flex items-center gap-2 text-sm font-medium transition-colors'
        >
          Xem thêm
          <ArrowRight className='h-4 w-4' />
        </Link>
      </div>
    </section>
  );
}
