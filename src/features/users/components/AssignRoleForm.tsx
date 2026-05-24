'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from '@/components/ui/table';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Role } from '@/features/role/types/role.types';

interface AssignRoleFormProps {
  roles: Role[];
  loading?: boolean;
  value: string;
  onChange: (roleId: string) => void;
}

const AssignRoleForm = ({
  roles,
  loading = false,
  value,
  onChange,
}: AssignRoleFormProps) => {
  if (loading) {
    return <div className='p-4 text-gray-500'>Loading roles...</div>;
  }

  return (
    <div className='rounded-lg bg-white p-4 shadow-sm'>
      <h2 className='mb-4 text-xl font-bold'>Gán vai trò</h2>
      <p className='mb-4 text-gray-600'>Gán người dùng vào một vai trò.</p>
      <RadioGroup
        value={value}
        onValueChange={onChange}
      >
        <Table className='w-full'>
          <TableHeader className='text-md font-semibold'>
            <TableRow>
              <TableHead>Tên vai trò</TableHead>
              <TableHead>Số lượng người dùng</TableHead>
              <TableHead>Quyền</TableHead>
              <TableHead>Ngày tạo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className='py-6 text-center text-gray-400'
                >
                  No roles available.
                </TableCell>
              </TableRow>
            ) : (
              roles.map((role) => (
                <TableRow key={role.roleId}>
                  <TableCell>
                    <div className='flex items-center gap-2'>
                      <RadioGroupItem
                        value={role.roleId}
                        id={`role-${role.roleId}`}
                      />
                      <label
                        htmlFor={`role-${role.roleId}`}
                        className='cursor-pointer'
                      >
                        {role.name}
                      </label>
                    </div>
                  </TableCell>
                  <TableCell>{role.permissionCount ?? '—'}</TableCell>
                  <TableCell>
                    <span className='rounded-xl bg-gray-100 px-2 py-1 text-xs text-gray-500'>
                      {role.permissionCount ?? 0} permissions
                    </span>
                  </TableCell>
                  <TableCell>
                    {role.createdAt
                      ? new Date(role.createdAt).toLocaleDateString()
                      : '—'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </RadioGroup>
    </div>
  );
};

export default AssignRoleForm;
