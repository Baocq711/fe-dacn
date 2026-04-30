'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { fetchCategories } from '../services/category.service';
import { fetchTags } from '../services/tag.service';
import type { Category, Tag } from '../types/product.types';
import './filter-panel-customer.css';

const MAX_PRICE = 10_000_000;
const PRICE_STEP = 50_000;

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    price,
  );

const SectionToggle = ({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) => (
  <button
    className='rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600'
    onClick={onToggle}
  >
    <ChevronDown
      className={`h-4 w-4 transition-transform ${collapsed ? '-rotate-90' : ''}`}
    />
  </button>
);

const FilterPanelCustomer = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlCategorySlug = searchParams.get('category') || '';
  const urlTagId = searchParams.get('tagId') || '';
  const urlMaxPrice = Number(searchParams.get('maxPrice')) || MAX_PRICE;

  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string>(urlCategorySlug);
  const [selectedTagId, setSelectedTagId] = useState<string>(urlTagId);
  const [isCategoryCollapsed, setIsCategoryCollapsed] = useState(false);
  const [isPriceRangeCollapsed, setIsPriceRangeCollapsed] = useState(false);
  const [isTagCollapsed, setIsTagCollapsed] = useState(false);
  const [priceRange, setPriceRange] = useState(urlMaxPrice);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    fetchCategories({ limit: 50 }).then((data) => {
      setCategories(data.categories);
    });
    fetchTags({ limit: 50 }).then((data) => {
      setTags(data.tags);
    });
  }, []);

  const updateUrlParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      params.delete('page');
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [searchParams, pathname, router],
  );

  const displayedCategories = showAllCategories
    ? categories
    : categories.slice(0, 5);
  const shouldShowToggle = categories.length > 5;

  const handleCategoryChange = (slug: string) => {
    const newValue = selectedCategorySlug === slug ? '' : slug;
    setSelectedCategorySlug(newValue);
    updateUrlParams({ category: newValue || null });
  };

  const handleTagChange = (tagId: string) => {
    const newValue = selectedTagId === tagId ? '' : tagId;
    setSelectedTagId(newValue);
    updateUrlParams({ tagId: newValue || null });
  };

  const handleClearAll = () => {
    setSelectedCategorySlug('');
    setSelectedTagId('');
    setPriceRange(MAX_PRICE);
    updateUrlParams({ category: null, tagId: null, maxPrice: null });
  };

  const handlePriceCommit = (value: number) => {
    setPriceRange(value);
    updateUrlParams({ maxPrice: value < MAX_PRICE ? String(value) : null });
  };

  const displayedTags = showAllTags ? tags : tags.slice(0, 5);
  const shouldShowTagToggle = tags.length > 5;

  return (
    <div className='space-y-1 rounded-lg border border-gray-100 bg-white p-4'>
      {/* Header */}
      <div className='mb-3 flex items-center justify-between border-b border-gray-100 pb-3'>
        <h6 className='text-sm font-semibold text-gray-900'>Filters</h6>
        <button
          className='hover:text-primary text-xs text-gray-400 transition-colors'
          onClick={handleClearAll}
        >
          Clear all
        </button>
      </div>

      {/* Category Filter */}
      <div className='py-3'>
        <div className='mb-2 flex items-center justify-between'>
          <h6 className='text-sm font-medium text-gray-900'>Category</h6>
          <SectionToggle
            collapsed={isCategoryCollapsed}
            onToggle={() => setIsCategoryCollapsed(!isCategoryCollapsed)}
          />
        </div>
        {!isCategoryCollapsed && (
          <>
            <div className='flex flex-col gap-1.5'>
              {displayedCategories.map((category) => (
                <label
                  key={category.categoryId}
                  className='flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-sm transition-colors hover:bg-gray-50'
                >
                  <Checkbox
                    checked={selectedCategorySlug === category.slug}
                    onCheckedChange={() => handleCategoryChange(category.slug)}
                  />
                  <span className='text-gray-600'>{category.name}</span>
                </label>
              ))}
            </div>
            {shouldShowToggle && (
              <button
                className='text-primary mt-1.5 text-xs font-medium hover:underline'
                onClick={() => setShowAllCategories(!showAllCategories)}
              >
                {showAllCategories
                  ? 'Show less'
                  : `Show more (${categories.length - 5})`}
              </button>
            )}
          </>
        )}
      </div>

      {/* Price Range */}
      <div className='border-t border-gray-100 py-3'>
        <div className='mb-2 flex items-center justify-between'>
          <h6 className='text-sm font-medium text-gray-900'>Price Range</h6>
          <SectionToggle
            collapsed={isPriceRangeCollapsed}
            onToggle={() => setIsPriceRangeCollapsed(!isPriceRangeCollapsed)}
          />
        </div>
        {!isPriceRangeCollapsed && (
          <div className='space-y-3'>
            <Input
              type='range'
              min='0'
              max={MAX_PRICE}
              step={PRICE_STEP}
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              onMouseUp={(e) =>
                handlePriceCommit(Number((e.target as HTMLInputElement).value))
              }
              onTouchEnd={(e) =>
                handlePriceCommit(Number((e.target as HTMLInputElement).value))
              }
              className='price-slider border-0 p-0 shadow-none focus-visible:ring-0'
              style={
                {
                  '--slider-percentage': `${(priceRange / MAX_PRICE) * 100}%`,
                } as React.CSSProperties
              }
            />
            <div className='flex justify-between text-xs text-gray-500'>
              <span>{formatPrice(priceRange)}</span>
              <span>{formatPrice(MAX_PRICE)}+</span>
            </div>
          </div>
        )}
      </div>

      {/* Tag Filter */}
      <div className='border-t border-gray-100 py-3'>
        <div className='mb-2 flex items-center justify-between'>
          <h6 className='text-sm font-medium text-gray-900'>Tag</h6>
          <SectionToggle
            collapsed={isTagCollapsed}
            onToggle={() => setIsTagCollapsed(!isTagCollapsed)}
          />
        </div>
        {!isTagCollapsed && (
          <>
            <div className='flex flex-col gap-1.5'>
              {displayedTags.map((tag) => (
                <label
                  key={tag.tagId}
                  className='flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-sm transition-colors hover:bg-gray-50'
                >
                  <Checkbox
                    checked={selectedTagId === tag.tagId}
                    onCheckedChange={() => handleTagChange(tag.tagId)}
                  />
                  <span className='flex items-center gap-1.5 text-gray-600'>
                    {/* {tag.icon && <span>{tag.icon}</span>} */}
                    {tag.name}
                  </span>
                </label>
              ))}
            </div>
            {shouldShowTagToggle && (
              <button
                className='text-primary mt-1.5 text-xs font-medium hover:underline'
                onClick={() => setShowAllTags(!showAllTags)}
              >
                {showAllTags ? 'Show less' : `Show more (${tags.length - 5})`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FilterPanelCustomer;
