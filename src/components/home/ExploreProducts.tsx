import Image from 'next/image';
import Link from 'next/link';
import { Heart, ArrowRight, Star } from 'lucide-react';

import { Button } from '@/components/ui/button';

const categories = [
  'Technologies',
  'Fashion',
  'Furniture',
  'Beauty',
  'Books',
  'Toys',
];

const products = [
  {
    id: 'men-shoes',
    name: 'Men Shoes',
    price: '$70',
    sold: '360 items sold',
    image: '/pexels-photo-3419692.jpeg',
    badge: null,
  },
  {
    id: 'velvet-shoes',
    name: 'Velvet Shoes',
    price: '$200',
    sold: '360 items sold',
    image: '/pexels-photo-4723162.jpeg',
    badge: null,
  },
  {
    id: 'women-sweater',
    name: 'Women Sweater',
    price: '$60',
    sold: '360 items sold',
    image: '/a703dbd6-0ed2-4d7b-aed1-680011479411.png',
    badge: 'Sale Off 10%',
  },
  {
    id: 'beige-handbag',
    name: 'Beige Handbag',
    price: '$220',
    sold: '360 items sold',
    image: '/02e4d3b0-9ff6-4aa3-84c0-b58362093a64.png',
    badge: null,
  },
  {
    id: 'classic-glasses',
    name: 'Classic Glasses',
    price: '$60',
    sold: '360 items sold',
    image: '/55d4eb28-3eab-4324-8f3e-72acd289b75d.png',
    badge: null,
  },
  {
    id: 'pink-dress',
    name: 'Pink Dress',
    price: '$160',
    sold: '360 items sold',
    image: '/f7fa6bd2-d33d-44ca-8a49-ca3c4253cf48.png',
    badge: 'Sale Off 10%',
  },
  {
    id: 'men-sweater',
    name: 'Men Sweater',
    price: '$60',
    sold: '360 items sold',
    image: '/pexels-photo-1894263.jpeg',
    badge: null,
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
  return (
    <section className='mx-auto max-w-6xl px-4 py-8'>
      <div className='mb-6 text-center'>
        <h2 className='text-2xl font-bold tracking-tight text-gray-900 md:text-3xl'>
          Khám phá sản phẩm mới
        </h2>
      </div>

      <div className='mb-6 flex items-center justify-center gap-4 overflow-x-auto pb-1 text-sm text-gray-500'>
        {categories.map((category) => {
          const active = category === 'Fashion';
          return (
            <button
              key={category}
              type='button'
              className={`relative px-2 py-1 whitespace-nowrap transition-colors ${
                active ? 'text-primary' : 'hover:text-gray-900'
              }`}
            >
              {category}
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
                Top 10 Best Sellers
              </h3>
              <Button
                asChild
                size='sm'
                className='mt-4 rounded-full bg-white px-4 text-sm font-semibold text-gray-900 hover:bg-white/90'
              >
                <Link href='/products'>
                  Shop now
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

        {products.map((product) => (
          <article
            key={product.id}
            className='group overflow-hidden rounded-xl bg-white shadow-[0_1px_12px_rgba(15,23,42,0.04)] transition-transform duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]'
          >
            <div className='relative flex min-h-[260px] items-center justify-center bg-gray-50 p-6'>
              {product.badge ? (
                <span className='absolute top-4 left-4 rounded-full bg-[#ff7a70] px-2.5 py-1 text-xs font-semibold text-white'>
                  {product.badge}
                </span>
              ) : null}
              <button
                type='button'
                aria-label={`Add ${product.name} to wishlist`}
                className='hover:text-primary absolute top-4 right-4 rounded-full text-gray-400 transition-colors'
              >
                <Heart className='h-5 w-5' />
              </button>
              <div className='relative h-36 w-full'>
                <Image
                  src={product.image}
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
                  {product.price}
                </p>
              </div>

              <div className='flex items-center justify-between gap-3'>
                <Rating />
                <span className='text-xs text-gray-400'>{product.sold}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className='mt-8 text-center'>
        <Link
          href='/products'
          className='text-primary hover:text-primary/80 inline-flex items-center gap-2 text-sm font-medium transition-colors'
        >
          See more
          <ArrowRight className='h-4 w-4' />
        </Link>
      </div>
    </section>
  );
}
