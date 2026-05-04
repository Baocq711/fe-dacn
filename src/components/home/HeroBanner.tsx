'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ShoppingCart, Zap, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';

const slides = [
  {
    id: 1,
    title: 'Flash Sale',
    subtitle: '09.09',
    gradient: 'from-primary/90 to-orange-400',
    image: '/f7fa6bd2-d33d-44ca-8a49-ca3c4253cf48.png',
  },
  {
    id: 2,
    title: 'Special Offer',
    subtitle: 'Up to 50% Off',
    gradient: 'from-rose-400 to-primary/90',
    image: '/f7fa6bd2-d33d-44ca-8a49-ca3c4253cf48.png',
  },
];

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const route = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  return (
    <div className='relative mx-auto max-w-6xl px-4 py-8'>
      <div
        className={`relative overflow-hidden rounded-2xl bg-linear-to-r ${slide.gradient} p-8 md:p-12`}
      >
        <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
          {/* Left Content */}
          <div className='z-10 mb-8 md:mb-0 md:w-1/2'>
            <div className='flex items-center gap-2'>
              <h1 className='text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-5xl'>
                {slide.title}
              </h1>
              <Zap className='h-7 w-7 text-yellow-200' />
            </div>
            <div className='mt-3 flex items-baseline gap-1'>
              <span className='text-4xl font-bold text-white/95 md:text-5xl lg:text-6xl'>
                {slide.subtitle}
              </span>
            </div>
            <p className='mt-2 max-w-sm text-sm text-white/80 md:text-base'>
              Discover amazing deals on top products
            </p>
            <Button
              className='mt-6 gap-2 rounded-full bg-white px-8 py-3 font-semibold text-gray-900 shadow-lg transition-all hover:bg-gray-50 hover:shadow-xl'
              size='lg'
              onClick={() => {
                route.push('/products');
              }}
            >
              <ShoppingCart className='h-5 w-5' />
              Shop now
            </Button>
          </div>

          {/* Right Content - Product Image */}
          <div className='relative z-10 flex items-center justify-center md:w-1/2'>
            {/* Rating Badge */}
            <div className='absolute top-0 right-4 z-20 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 shadow-md backdrop-blur-sm'>
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className='h-3.5 w-3.5 fill-amber-400 text-amber-400'
                />
              ))}
            </div>

            {/* Product Image */}
            <div className='relative h-48 w-full md:h-72'>
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                className='object-contain'
                priority
              />
            </div>
          </div>
        </div>

        {/* Carousel Dots */}
        <div className='absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2'>
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? 'h-2.5 w-6 bg-white'
                  : 'h-2.5 w-2.5 bg-white/40 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
