'use client';

import type { Address } from '@/features/account/types/address.types';
import { Button } from '@/components/ui/button';
import { MapPin, Pencil, Trash2 } from 'lucide-react';

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (addressId: string) => void;
  onSetDefaultShipping: (addressId: string) => void;
  onSetDefaultBilling: (addressId: string) => void;
  isDeleting: boolean;
}

const AddressCard = ({
  address,
  onEdit,
  onDelete,
  onSetDefaultShipping,
  onSetDefaultBilling,
  isDeleting,
}: AddressCardProps) => {
  return (
    <div className='flex items-start justify-between gap-4 rounded-md border p-4'>
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-center gap-2'>
          <MapPin className='h-4 w-4 text-gray-400' />
          <span className='text-sm font-semibold text-gray-800'>
            {address.label}
          </span>

          {address.isDefaultShipping && (
            <span className='rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800'>
              Giao hàng
            </span>
          )}

          {address.isDefaultBilling && (
            <span className='rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800'>
              Thanh toán
            </span>
          )}
        </div>

        <p className='mt-1 text-sm text-gray-700'>
          {address.name} &middot; {address.phone}
        </p>
        <p className='mt-0.5 text-sm text-gray-500'>{address.detail}</p>
      </div>

      <div className='flex shrink-0 flex-col gap-1'>
        <div className='flex gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onEdit(address)}
            disabled={isDeleting}
            title='Sửa'
          >
            <Pencil className='h-4 w-4' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onDelete(address.addressId)}
            disabled={isDeleting}
            title='Xóa'
          >
            <Trash2 className='h-4 w-4 text-red-500' />
          </Button>
        </div>

        {!address.isDefaultShipping && (
          <Button
            variant='outline'
            size='sm'
            className='text-xs'
            onClick={() => onSetDefaultShipping(address.addressId)}
            disabled={isDeleting}
          >
            Đặt giao hàng
          </Button>
        )}

        {!address.isDefaultBilling && (
          <Button
            variant='outline'
            size='sm'
            className='text-xs'
            onClick={() => onSetDefaultBilling(address.addressId)}
            disabled={isDeleting}
          >
            Đặt thanh toán
          </Button>
        )}
      </div>
    </div>
  );
};

export default AddressCard;
