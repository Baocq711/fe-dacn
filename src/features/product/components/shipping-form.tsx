'use client';

import React from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ShippingForm = () => {
  const [isCategoryCollapsed, setIsCategoryCollapsed] =
    React.useState<boolean>(false);
  const [hasInternational, setHasInternational] =
    React.useState<boolean>(false);

  return (
    <div className='flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='mb-4 flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Vận chuyển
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
        <div className='flex flex-col gap-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <div className='space-y-1'>
              <Label>Khối lượng</Label>
              <Input
                type='number'
                className='h-10 w-full'
                placeholder='Enter weight in kg'
              />
            </div>
            <div className='space-y-1'>
              <Label>Đơn vị</Label>
              <Select defaultValue='kg'>
                <SelectTrigger className='h-10 w-full'>
                  <SelectValue placeholder='Select unit' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='kg'>Kilogram (kg)</SelectItem>
                  <SelectItem value='lb'>Piece(s)</SelectItem>
                  <SelectItem value='g'>Gram (g)</SelectItem>
                  <SelectItem value='oz'>Ounce (oz)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='mb-2 flex items-center gap-2 self-end'>
              <Checkbox
                checked={hasInternational}
                onCheckedChange={(checked) =>
                  setHasInternational(checked === true)
                }
              />
              <Label className='peer-checked:text-primary'>
                Có hình thức COD
              </Label>
            </div>
          </div>
          <div className='grid grid-cols-1 gap-4 space-y-1 md:grid-cols-3'>
            <div className='w-10 space-y-1'>
              <Label>Kích thước</Label>
            </div>
            <div className='space-y-1'>
              <Input
                type='text'
                placeholder='Chiều dài'
                className='h-10 w-full'
              />
            </div>
            <div className='space-y-1'>
              <Input
                type='text'
                placeholder='Chiều rộng'
                className='h-10 w-full'
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShippingForm;
