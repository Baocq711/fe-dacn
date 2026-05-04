'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X, Minus, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCart } from '@/features/cart/context/cart-context';
import type { CartUIItem } from '@/features/cart/types/cart.types';
import { Input } from '@/components/ui/input';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartItemRow = ({
  item,
  onUpdateQuantity,
  onRemove,
  isSelected,
  onToggleSelect,
}: {
  item: CartUIItem;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  isSelected: boolean;
  onToggleSelect: (nextChecked: boolean) => void;
}) => {
  const price = item.variant.price;
  const image = item.variant.images?.[0] ?? item.product.images?.[0] ?? '';

  return (
    <div className='flex items-center gap-4'>
      <Input
        type='checkbox'
        checked={isSelected}
        onChange={(e) => {
          onToggleSelect(e.target.checked);
        }}
        className='focus:ring-primary mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 accent-orange-600 focus:ring-2'
      />
      {image && (
        <Image
          src={image}
          alt={item.product.name}
          width={80}
          height={80}
          className='h-20 w-20 rounded-lg object-cover'
          unoptimized
        />
      )}
      <div className='flex-1'>
        <h3 className='text-sm font-semibold text-gray-800'>
          {item.product.name}
        </h3>
        <p className='text-xs text-gray-500'>{item.variant.name}</p>
        <p className='mt-1 text-sm font-medium text-gray-800'>
          {price.toLocaleString('vi-VN')}₫
        </p>
        <div className='mt-1 flex items-center gap-2'>
          <button
            className='rounded bg-gray-200 px-1.5 py-0.5 hover:bg-gray-300 disabled:opacity-50'
            disabled={item.quantity <= 1}
            onClick={() => onUpdateQuantity(item.quantity - 1)}
          >
            <Minus className='h-3 w-3' />
          </button>
          <span className='text-sm'>{item.quantity}</span>
          <button
            className='rounded bg-gray-200 px-1.5 py-0.5 hover:bg-gray-300'
            onClick={() => onUpdateQuantity(item.quantity + 1)}
          >
            <Plus className='h-3 w-3' />
          </button>
        </div>
      </div>
      <div className='flex flex-col items-end gap-1'>
        <button
          className='rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500'
          onClick={onRemove}
        >
          <X className='h-4 w-4' />
        </button>
        <span className='text-sm font-medium'>
          {(price * item.quantity).toLocaleString('vi-VN')}₫
        </span>
      </div>
    </div>
  );
};

const CartDrawer = ({ isOpen, onClose }: CartDrawerProps) => {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    removeItem,
    selectedKeys,
    toggleSelected,
    setSelectedKeys,
  } = useCart();
  const [mounted, setMounted] = useState(false);

  const keyFor = (item: CartUIItem) =>
    `${item.product.productId}-${item.variant.variantId}`;

  const itemKeys = useMemo(() => items.map((it) => keyFor(it)), [items]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && items.length > 10) {
      onClose();
      router.push('/cart');
    }
  }, [isOpen, items.length, onClose, router]);

  const total = items.reduce((sum, i) => sum + i.variant.price * i.quantity, 0);

  const selectedTotal = items.reduce((sum, i) => {
    const k = keyFor(i);
    if (selectedKeys.includes(k)) {
      return sum + i.variant.price * i.quantity;
    }
    return sum;
  }, 0);

  const displayedTotal = selectedKeys.length > 0 ? selectedTotal : total;

  if (!isOpen || !mounted) return null;

  return createPortal(
    <>
      <div
        className='fixed inset-0 z-40 bg-black/40'
        onClick={onClose}
      />

      <div className='fixed top-0 right-0 z-50 flex h-full w-96 flex-col bg-white shadow-lg'>
        <div className='flex items-center justify-between border-b p-6'>
          <div className='flex items-center gap-3'>
            <Input
              type='checkbox'
              checked={
                items.length > 0 && selectedKeys.length === itemKeys.length
              }
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedKeys(itemKeys);
                } else {
                  setSelectedKeys([]);
                }
              }}
              className='text-primary focus:ring-primary h-4 w-4 cursor-pointer rounded border-gray-300 accent-orange-600 focus:ring-2'
            />
            <h2 className='text-primary text-2xl font-bold'>
              Giỏ hàng ({items.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className='rounded p-1 hover:bg-gray-100'
          >
            <X className='h-6 w-6 text-gray-600' />
          </button>
        </div>

        <div className='flex-1 space-y-4 overflow-y-auto p-6'>
          {items.length === 0 ? (
            <p className='py-10 text-center text-gray-500'>Giỏ hàng trống.</p>
          ) : (
            items.map((item) => {
              const k = keyFor(item);
              return (
                <CartItemRow
                  key={k}
                  item={item}
                  isSelected={selectedKeys.includes(k)}
                  onToggleSelect={(nextChecked) => {
                    const currentlySelected = selectedKeys.includes(k);
                    if (nextChecked !== currentlySelected) {
                      toggleSelected(k);
                    }
                  }}
                  onUpdateQuantity={(qty) =>
                    updateQuantity(
                      item.product.productId,
                      item.variant.variantId,
                      qty,
                    )
                  }
                  onRemove={() =>
                    removeItem(item.product.productId, item.variant.variantId)
                  }
                />
              );
            })
          )}
        </div>

        <div className='border-t px-6 py-4'>
          {items.length > 0 && (
            <div className='mb-3 flex justify-between text-sm font-medium'>
              <span>Tổng cộng:</span>
              <span className='text-lg font-semibold'>
                {displayedTotal.toLocaleString('vi-VN')}₫
              </span>
            </div>
          )}
          <Button
            className='bg-primary hover:bg-primary/90 h-12 w-full rounded-full font-medium text-white'
            disabled={items.length === 0}
            onClick={() => {
              onClose();
              router.push('/checkout');
            }}
          >
            Thanh toán
          </Button>
          <Button
            variant='outline'
            className='mt-2 h-10 w-full rounded-full'
            onClick={() => {
              onClose();
              router.push('/cart');
            }}
          >
            Xem giỏ hàng
          </Button>
        </div>
      </div>
    </>,
    document.body,
  );
};

export default CartDrawer;
