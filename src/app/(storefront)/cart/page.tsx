'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Minus,
  Plus,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useCart } from '@/features/cart/context/cart-context';
import type { CartUIItem } from '@/features/cart/types/cart.types';

function itemKey(item: CartUIItem) {
  return `${item.product.productId}-${item.variant.variantId}`;
}

const CartItemRow = ({
  item,
  selected,
  onToggle,
  onUpdateQuantity,
  onRemove,
}: {
  item: CartUIItem;
  selected: boolean;
  onToggle: () => void;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}) => {
  const price = item.variant.price;
  const image = item.variant.images?.[0] ?? item.product.images?.[0] ?? '';

  return (
    <div className='flex items-start justify-between gap-4 rounded-lg bg-white p-4 shadow'>
      <div className='flex items-start gap-4'>
        <Checkbox
          checked={selected}
          onCheckedChange={() => onToggle()}
        />
        {image && (
          <Image
            src={image}
            alt={item.product.name}
            width={96}
            height={96}
            className='h-24 w-24 rounded-md object-cover'
            unoptimized
          />
        )}
        <div>
          <h2 className='text-lg font-medium'>{item.product.name}</h2>
          <p className='text-sm text-gray-500'>{item.variant.name}</p>
          {item.variant.attributes &&
            Object.keys(item.variant.attributes).length > 0 && (
              <p className='text-sm text-gray-500'>
                {Object.entries(item.variant.attributes)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(', ')}
              </p>
            )}
          <p className='font-semibold text-gray-800'>
            {price.toLocaleString('vi-VN')}₫
          </p>
          <div className='mt-2 flex items-center gap-2'>
            <button
              className='rounded-l bg-gray-200 px-2 py-1 hover:bg-gray-300 disabled:opacity-50'
              disabled={item.quantity <= 1}
              onClick={() => onUpdateQuantity(item.quantity - 1)}
            >
              <Minus className='h-4 w-4' />
            </button>
            <span className='px-4'>{item.quantity}</span>
            <button
              className='rounded-r bg-gray-200 px-2 py-1 hover:bg-gray-300'
              onClick={() => onUpdateQuantity(item.quantity + 1)}
            >
              <Plus className='h-4 w-4' />
            </button>
          </div>
        </div>
      </div>
      <div className='flex flex-col items-end text-right'>
        <span className='text-sm text-gray-400'>
          {price.toLocaleString('vi-VN')}₫/unit
        </span>
        <p className='mt-3 text-lg font-semibold'>
          {(price * item.quantity).toLocaleString('vi-VN')}₫
        </p>
        <button
          className='mt-3 flex items-center gap-1 text-sm text-red-600 hover:underline'
          onClick={onRemove}
        >
          <X className='size-4' />
          Xóa
        </button>
      </div>
    </div>
  );
};

const CartPage = () => {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const {
    items,
    loading,
    updateQuantity,
    removeItem,
    selectedKeys,
    setSelectedKeys,
    toggleSelected,
  } = useCart();

  const selectedSet = React.useMemo(
    () => new Set(selectedKeys),
    [selectedKeys],
  );

  const isSelectAll = items.length > 0 && selectedKeys.length === items.length;

  // Phân trang
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedItems = items.slice(startIndex, endIndex);

  const handleToggleSelectAll = () => {
    if (isSelectAll) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(items.map((it) => itemKey(it)));
    }
  };

  const selectedItems = items.filter((i) => selectedSet.has(itemKey(i)));
  const selectedTotal = selectedItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0,
  );
  const selectedQuantity = selectedItems.reduce(
    (sum, i) => sum + i.quantity,
    0,
  );

  if (loading) {
    return (
      <main className='container mx-auto mt-4 mb-8 flex items-center justify-center px-4 py-20'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </main>
    );
  }

  return (
    <main className='container mx-auto mt-4 mb-8 px-4'>
      <h1 className='mb-6 text-2xl font-semibold'>Giỏ hàng ({items.length})</h1>

      {items.length === 0 ? (
        <div className='py-20 text-center'>
          <p className='text-gray-600'>Giỏ hàng của bạn đang trống.</p>
          <Link href='/products'>
            <Button className='mt-4'>Tiếp tục mua sắm</Button>
          </Link>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-4'>
          <div className='space-y-4 lg:col-span-3'>
            <label className='inline-flex cursor-pointer items-center'>
              <Checkbox
                checked={isSelectAll}
                onCheckedChange={() => handleToggleSelectAll()}
              />
              <span className='ml-2 font-medium'>Chọn tất cả</span>
            </label>
          </div>

          <div className='space-y-4 lg:col-span-3'>
            {paginatedItems.map((item) => {
              const key = itemKey(item);
              return (
                <CartItemRow
                  key={key}
                  item={item}
                  selected={selectedSet.has(key)}
                  onToggle={() => toggleSelected(key)}
                  onUpdateQuantity={(qty) =>
                    updateQuantity(item.cartItemId, qty)
                  }
                  onRemove={() => {
                    removeItem(item.cartItemId);
                  }}
                />
              );
            })}
            {totalPages > 1 && (
              <div className='flex items-center justify-between lg:col-span-3'>
                <Button
                  variant='outline'
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className='flex items-center gap-2'
                >
                  <ChevronLeft className='h-4 w-4' />
                  Trước
                </Button>
                <div className='flex items-center gap-2'>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-8 w-8 rounded ${
                          currentPage === page
                            ? 'bg-[#ff786cff] font-semibold text-white'
                            : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>
                <Button
                  variant='outline'
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className='flex items-center gap-2'
                >
                  Sau
                  <ChevronRight className='h-4 w-4' />
                </Button>
              </div>
            )}
          </div>

          <aside className='h-fit rounded-lg bg-white p-6 shadow lg:col-span-1 lg:max-w-xs'>
            <h3 className='mb-4 text-lg font-semibold'>Tóm tắt đơn hàng</h3>
            <div className='text-gray-600'>
              <div className='flex justify-between py-2'>
                <span>Số sản phẩm đã chọn</span>
                <span>{selectedQuantity}</span>
              </div>
              <div className='flex justify-between py-2'>
                <span>Tổng tiền</span>
                <span className='font-semibold text-gray-800'>
                  {selectedTotal.toLocaleString('vi-VN')}₫
                </span>
              </div>
            </div>
            <div className='mt-4 border-t pt-4'>
              <Button
                className='w-full'
                disabled={selectedKeys.length === 0}
                onClick={() => {
                  router.push('/checkout');
                }}
              >
                Tiến hành thanh toán
              </Button>
              <Link href='/products'>
                <Button
                  variant='outline'
                  className='mt-2 w-full'
                >
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default CartPage;
