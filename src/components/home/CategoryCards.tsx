import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serverApi } from '@/lib/api/server';
import type {
  Category,
  CategoryListResponse,
} from '@/features/product/types/product.types';

// Fallback data when API is unavailable
const fallbackCategories: Category[] = [
  {
    categoryId: '1',
    name: 'Áo nữ',
    slug: 'ao-nu',
  },
  {
    categoryId: '2',
    name: 'Đầm váy',
    slug: 'dam-vay',
  },
  {
    categoryId: '3',
    name: 'Áo khoác',
    slug: 'ao-khoac',
  },
];

// Assign rotating colours to categories
const colorPalette = [
  {
    color: 'text-primary',
    bgColor: 'bg-primary/5',
    borderColor: 'border-primary/20',
    hoverBg: 'hover:bg-primary/10',
  },
  {
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    hoverBg: 'hover:bg-amber-100',
  },
  {
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
    borderColor: 'border-teal-200',
    hoverBg: 'hover:bg-teal-100',
  },
  {
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
    hoverBg: 'hover:bg-violet-100',
  },
  {
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    hoverBg: 'hover:bg-rose-100',
  },
  {
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    hoverBg: 'hover:bg-sky-100',
  },
];

const CategoryCards = async () => {
  let displayedCategories: Category[] = fallbackCategories;

  try {
    const response = await serverApi<CategoryListResponse>('/api/v1/categories', {
      query: { limit: 3 },
    });

    if (response.data?.categories?.length) {
      displayedCategories = response.data.categories.slice(0, 3);
    }
  } catch {
    // Keep fallback categories when backend fetch fails.
  }

  return (
    <div className='mx-auto max-w-6xl px-4 py-8'>
      <h2 className='mb-6 text-xl font-semibold text-gray-900'>
        Danh mục mua sắm
      </h2>
      <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6'>
        {displayedCategories.map((category, idx) => {
          const palette = colorPalette[idx % colorPalette.length];
          return (
            <Link
              key={category.categoryId}
              href={`/products?category=${category.slug}`}
              className={`${palette.bgColor} ${palette.borderColor} ${palette.hoverBg} group flex items-center justify-between rounded-xl border p-5 transition-all duration-200 hover:shadow-md`}
            >
              <div className='flex flex-col gap-2'>
                <span className={`text-base font-semibold ${palette.color}`}>
                  {category.name}
                </span>
                <span className='flex items-center gap-1 text-xs font-medium text-gray-500 transition-colors group-hover:text-gray-700'>
                  Mua ngay
                  <ArrowRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCards;
