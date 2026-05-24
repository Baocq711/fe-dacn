'use client';

import React from 'react';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import type { DetailsValue } from './DetailsForm';
import type { Role } from '@/features/role/types/role.types';

interface ReviewDetailProps {
  details: DetailsValue;
  roleId: string;
  roles: Role[];
}

const ReviewDetail = ({ details, roleId, roles }: ReviewDetailProps) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const selectedRole = roles.find((r) => r.roleId === roleId);

  return (
    <div className='rounded-lg bg-white p-4 shadow-sm'>
      <h1 className='mb-4 text-2xl font-bold'>Review Details</h1>
      <p className='mb-4 text-gray-600'>
        Review the information below before adding the user.
      </p>

      {/* Dates & Status */}
      <div className='mb-4 flex flex-col gap-4'>
        <div className='flex flex-1 items-center gap-2'>
          <h4 className='text-md font-semibold'>Start Date</h4>
          <span>{details.startDate || '—'}</span>
        </div>
        <div className='flex flex-1 items-center gap-2'>
          <h4 className='text-md font-semibold'>End Date</h4>
          <span className='text-gray-500'>{details.endDate || '—'}</span>
        </div>
      </div>

      {/* User Details */}
      <div className='mb-4 border-b pb-4'>
        <h3 className='mb-2 text-lg font-semibold'>Thông tin người dùng</h3>
        <div className='w-full overflow-x-auto'>
          <Table className='min-w-160'>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Position</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {details.users.filter((u) => u.name || u.email).length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className='text-center text-gray-400'
                  >
                    No users entered.
                  </TableCell>
                </TableRow>
              ) : (
                details.users
                  .filter((u) => u.name || u.email)
                  .map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name || '—'}</TableCell>
                      <TableCell>{user.email || '—'}</TableCell>
                      <TableCell>{user.position || '—'}</TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Access Type */}
      <div className='mb-4 border-b pb-4'>
        <h3 className='mb-2 text-lg font-semibold'>Loại truy cập</h3>
        <p className='text-gray-600'>
          {details.accessType === 'auto'
            ? 'Mật khẩu tự động tạo'
            : 'Mật khẩu tùy chỉnh'}
        </p>
        {details.accessType === 'custom' && (
          <div className='mt-2 flex items-center gap-2'>
            <Input
              type={showPassword ? 'text' : 'password'}
              value={details.password}
              readOnly
              className='w-56 p-2 text-gray-600'
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className='text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline'
            >
              {showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
            </button>
          </div>
        )}
      </div>

      {/* Role */}
      <div className='mb-4'>
        <h3 className='mb-2 text-lg font-semibold'>Vai trò được gán</h3>
        {selectedRole ? (
          <div className='w-full overflow-x-auto'>
            <Table className='min-w-120'>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên vai trò</TableHead>
                  <TableHead>Quyền</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{selectedRole.name}</TableCell>
                  <TableCell>
                    {selectedRole.permissionCount ?? '—'} permissions
                  </TableCell>
                  <TableCell>
                    {selectedRole.createdAt
                      ? new Date(selectedRole.createdAt).toLocaleDateString()
                      : '—'}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className='text-sm text-gray-400'>No role selected.</p>
        )}
      </div>
    </div>
  );
};

export default ReviewDetail;
