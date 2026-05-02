'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import type { GeneralInfoValue } from './GeneralInfoForm';

interface ReviewDetailsProps {
  general: GeneralInfoValue;
  permissionIds: string[];
  permissionNames?: Record<string, string>;
}

const ReviewDetails: React.FC<ReviewDetailsProps> = ({
  general,
  permissionIds,
  permissionNames = {},
}) => {
  return (
    <div className='flex w-full flex-col gap-6 lg:flex-row'>
      {/* General info */}
      <div className='w-full rounded-lg bg-white p-6 lg:w-1/2'>
        <h2 className='mb-4 border-b pb-2 text-lg font-semibold'>
          General Information
        </h2>
        <dl className='space-y-3'>
          <div className='flex justify-between'>
            <dt className='text-sm text-gray-500'>Code</dt>
            <dd className='font-mono text-sm font-medium'>
              {general.code || '—'}
            </dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-sm text-gray-500'>Name</dt>
            <dd className='text-sm font-medium'>{general.name || '—'}</dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-sm text-gray-500'>Description</dt>
            <dd className='max-w-xs text-right text-sm text-gray-700'>
              {general.description || '—'}
            </dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-sm text-gray-500'>Status</dt>
            <dd>
              <Badge variant={general.isActive ? 'default' : 'secondary'}>
                {general.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </dd>
          </div>
        </dl>
      </div>

      {/* Selected permissions */}
      <div className='w-full rounded-lg bg-white p-6 lg:w-1/2'>
        <h2 className='mb-4 border-b pb-2 text-lg font-semibold'>
          Selected Permissions ({permissionIds.length})
        </h2>
        {permissionIds.length === 0 ? (
          <p className='text-sm text-gray-400'>No permissions selected.</p>
        ) : (
          <div className='flex flex-wrap gap-2'>
            {permissionIds.map((id) => (
              <Badge
                key={id}
                variant='outline'
                className='font-mono text-xs'
              >
                {permissionNames[id] ?? id}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewDetails;
