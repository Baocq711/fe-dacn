'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import FilterPanelCustomer from '@/features/product/components/filter-panel-customer';
import ProductCardSquare from '@/features/product/components/product-card-square';
import { fetchProducts } from '@/features/product/services/product.service';
import type { Product } from '@/features/product/types/product.types';
import ProductCardRectangle from '@/features/product/components/product-card-rectangle';

const SORT_OPTIONS = [
  { label: 'Newest', value: 'created_at-desc' },
  { label: 'Price: Low to High', value: 'base_price-asc' },
  { label: 'Price: High to Low', value: 'base_price-desc' },
  { label: 'Name: A-Z', value: 'name-asc' },
  { label: 'Name: Z-A', value: 'name-desc' },
];

const ProductListPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isGridView, setIsGridView] = useState(true);
  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const order = (searchParams.get('order') as 'asc' | 'desc') || undefined;
  const orderBy = searchParams.get('order_by') || undefined;
  const categorySlug = searchParams.get('category') || undefined;
  const maxPrice = Number(searchParams.get('maxPrice')) || undefined;

  const [searchInput, setSearchInput] = useState(search);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentSort = orderBy && order ? `${orderBy}-${order}` : '';

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProducts({
        page,
        limit: 12,
        search: search || undefined,
        orderBy: orderBy || undefined,
        order: order === 'asc' ? 1 : order === 'desc' ? 0 : undefined,
        categorySlug,
      });
      console.log(data);
      const filtered = maxPrice
        ? data.products.filter((p) => p.basePrice <= maxPrice)
        : data.products;
      setProducts(filtered);
      setTotalPages(data.pagination.totalPages);
    } catch {
      setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
      setProducts([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, order, orderBy, categorySlug, maxPrice]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    router.push(`/products?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    updateParams({ page: String(newPage) });
  };

  const handleSearch = () => {
    updateParams({
      search: searchInput || null,
      page: '1',
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split('-');
    updateParams({
      order_by: sortBy,
      order: sortOrder,
      page: '1',
    });
  };

  return (
    <main className='container mx-auto px-4 py-8'>
      {/* Page header */}
      <div className='mb-6'>
        <h1 className='text-2xl font-bold text-gray-900'>Products</h1>
        <p className='mt-1 text-sm text-gray-500'>
          Browse our collection of products
        </p>
      </div>

      <div className='flex gap-8'>
        {/* Sidebar filter — hidden on mobile */}
        <aside className='hidden w-64 shrink-0 lg:block'>
          <FilterPanelCustomer />
        </aside>

        {/* Main content */}
        <div className='flex-1'>
          {/* Toolbar: Search + Sort + Mobile Filter */}
          <div className='mb-6 flex items-center gap-2 sm:justify-between sm:gap-3'>
            {/* Search */}
            <div className='relative min-w-0 flex-1 sm:max-w-xs'>
              <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
              <Input
                type='text'
                placeholder='Search products...'
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className='rounded-lg bg-white pl-9 text-sm'
              />
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              {/* Sort */}
              <Select
                value={currentSort}
                onValueChange={handleSortChange}
              >
                <SelectTrigger className='w-32 text-sm sm:w-44'>
                  <SelectValue placeholder='Sort by' />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View mode toggle */}
              <div className='hidden items-center rounded-md border sm:flex'>
                <Button
                  type='button'
                  variant={isGridView ? 'default' : 'ghost'}
                  size='icon'
                  className='h-9 w-9 rounded-r-none'
                  onClick={() => setIsGridView(true)}
                  aria-label='Switch to grid view'
                >
                  <LayoutGrid className='h-4 w-4' />
                </Button>
                <Button
                  type='button'
                  variant={!isGridView ? 'default' : 'ghost'}
                  size='icon'
                  className='h-9 w-9 rounded-l-none border-l'
                  onClick={() => setIsGridView(false)}
                  aria-label='Switch to list view'
                >
                  <List className='h-4 w-4' />
                </Button>
              </div>

              {/* Mobile filter button */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant='outline'
                    size='icon'
                    className='lg:hidden'
                  >
                    <SlidersHorizontal className='h-4 w-4' />
                  </Button>
                </DialogTrigger>
                <DialogContent className='max-h-[80vh] overflow-y-auto border-0 bg-transparent p-0 shadow-none'>
                  <DialogTitle className='sr-only'>Filter products</DialogTitle>
                  <FilterPanelCustomer />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Product grid */}
          {isLoading ? (
            <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6'>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
              <div className='animate-pulse rounded-lg border border-gray-100 bg-white'>
                <div className='aspect-square bg-gray-200' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 rounded bg-gray-200' />
                  <div className='h-5 w-1/3 rounded bg-gray-200' />
                </div>
              </div>
            </div>
          ) : error ? (
            <div className='flex flex-col items-center justify-center py-20'>
              <p className='text-red-500'>{error}</p>
              <Button
                variant='outline'
                className='mt-4'
                onClick={loadProducts}
              >
                Thử lại
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-20'>
              <p className='text-gray-500'>No products found.</p>
            </div>
          ) : isGridView ? (
            <div className='mb-12 flex justify-end'>
              <div className='w-full max-w-285'>
                <div className='grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-8'>
                  {products.map((p: (typeof products)[number]) => (
                    <ProductCardSquare
                      key={p.productId}
                      product={p}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className='grid grid-cols-1 gap-4'>
              {products.map((p) => (
                <ProductCardRectangle
                  key={p.productId}
                  product={p}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {products.length > 0 && totalPages > 1 && (
            <div className='mt-10 flex items-center justify-center gap-1'>
              <Button
                variant='ghost'
                size='icon'
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                className='h-9 w-9'
              >
                <ChevronLeft className='h-4 w-4' />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalPages ||
                    (p >= page - 1 && p <= page + 1),
                )
                .reduce<(number | string)[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1)
                    acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  typeof item === 'string' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className='flex h-9 w-9 items-center justify-center text-sm text-gray-400'
                    >
                      ...
                    </span>
                  ) : (
                    <Button
                      key={item}
                      variant={item === page ? 'default' : 'ghost'}
                      size='sm'
                      className='h-9 w-9'
                      onClick={() => handlePageChange(item)}
                    >
                      {item}
                    </Button>
                  ),
                )}
              <Button
                variant='ghost'
                size='icon'
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
                className='h-9 w-9'
              >
                <ChevronRight className='h-4 w-4' />
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProductListPage;
