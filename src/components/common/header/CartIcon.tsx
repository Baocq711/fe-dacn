'use client';

import { Button } from '@/components/ui/button';
import { useCart } from '@/features/cart/context/cart-context';
import { ShoppingCart } from 'lucide-react';
import React, { useState } from 'react';
import CartDrawer from './CartDrawer';

const CartIcon = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { count } = useCart();

  return (
    <>
      <Button
        variant='ghost'
        size='icon'
        className='relative'
        onClick={() => setIsCartOpen(true)}
      >
        <ShoppingCart className='h-5 w-5 text-gray-600' />
        {count > 0 && (
          <span className='absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white'>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </Button>
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </>
  );
};

export default CartIcon;

