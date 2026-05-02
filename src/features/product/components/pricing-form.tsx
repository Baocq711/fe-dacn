'use client';
import React, { useState } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ProductPricingForm = () => {
  const [isCategoryCollapsed, setIsCategoryCollapsed] = React.useState(false);
  const [isSettingCollapsed, setIsSettingCollapsed] = React.useState(true);
  const [attribute, setAttribute] = useState<string>('');

  return (
    <form className='flex flex-col gap-4 rounded-lg bg-white p-6'>
      {/* Header  */}
      <div className='mb-4 flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Pricing
          <CheckCircle2 className='size-6 text-green-600' />
        </div>
        <button
          type='button'
          onClick={() => setIsCategoryCollapsed(!isCategoryCollapsed)}
          className='rounded p-1 transition-transform hover:bg-gray-100'
        >
          <ChevronDown
            className={`size-5 transition-transform ${
              isCategoryCollapsed ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {!isCategoryCollapsed && (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='space-y-1'>
            <Label>Regular Price</Label>
            <Input
              type='number'
              className='h-10 w-full bg-gray-100'
              readOnly
            />
          </div>

          <div className='space-y-1'>
            <Label>Sale Price</Label>
            <Input
              type='number'
              placeholder='Enter sale price'
              className='h-10 w-full'
            />
          </div>

          {/* advanced settings */}
          <div className='md:col-span-2'>
            <button
              type='button'
              className='text-primary mt-2 flex items-center gap-1 text-sm hover:underline'
              onClick={() => setIsSettingCollapsed(!isSettingCollapsed)}
            >
              Advanced settings
              <ChevronDown
                className={`size-5 transition-transform ${
                  isSettingCollapsed ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {!isSettingCollapsed && (
            <div className='md:col-span-2'>
              <div className='mt-2 grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-1'>
                  <Label>Cost Price</Label>
                  <Input
                    type='number'
                    placeholder='Enter cost price'
                    className='h-10 w-full'
                  />
                </div>
                <div className='space-y-1'>
                  <Label>Profit</Label>
                  <Input
                    type='number'
                    className='h-10 w-full bg-gray-100'
                    readOnly
                  />
                </div>
              </div>
              <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-1'>
                  <Label>Tax</Label>
                  <Select
                    value={attribute || undefined}
                    onValueChange={setAttribute}
                  >
                    <SelectTrigger className='h-10 w-full'>
                      <SelectValue placeholder='Select tax mode' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='inclusive'>Inclusive</SelectItem>
                      <SelectItem value='exclusive'>Exclusive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {attribute === 'exclusive' && (
                  <div className='space-y-1'>
                    <Label>Tax Rate (%)</Label>
                    <Input
                      type='number'
                      placeholder='Enter tax rate'
                      className='h-10 w-full'
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
};

export default ProductPricingForm;
