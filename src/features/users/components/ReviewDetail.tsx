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

const userList = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    department: 'Engineering',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    department: 'Marketing',
  },
  {
    id: 3,
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
    department: 'Sales',
  },
];

const accessTypes = {
  userAccess: 'Custom password',
  password: '12345678',
};

const permissionList = [
  {
    module: 'User Management',
    permissions: ['create_user', 'edit_user', 'delete_user'],
  },
  {
    module: 'Role Management',
    permissions: ['create_role', 'edit_role', 'delete_role'],
  },
  {
    module: 'Department Management',
    permissions: ['create_department', 'edit_department', 'delete_department'],
  },
];

const ReviewDetail = () => {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <div className='rounded-lg bg-white p-4 shadow-sm'>
      <h1 className='mb-4 text-2xl font-bold'>Review Detail</h1>
      <p className='mb-4 text-gray-600'>
        Detailed information about the selected review.
      </p>
      <div>
        <div className='mb-4 flex flex-col gap-4'>
          <div className='flex flex-1 items-center gap-2'>
            <h4 className='text-md font-semibold'>Start Date</h4>
            <span>2024-01-01</span>
          </div>

          <div className='flex flex-1 items-center gap-2'>
            <h4 className='text-md font-semibold'>End Date</h4>
            <span className='text-gray-500'>2024-01-31</span>
          </div>

          <div className='flex flex-1 items-center gap-2'>
            <h4 className='text-md font-semibold'>Status</h4>
            <span className='rounded-full border border-green-500 px-2 text-green-500'>
              Active
            </span>
          </div>
          <div className='border-b'>
            <h3 className='mb-2 text-lg font-semibold'>User Details</h3>
            <div className='w-full overflow-x-auto'>
              <Table className='min-w-[640px]'>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Position</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userList.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.department}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <h3 className='mt-6 mb-2 border-t pt-4 text-lg font-semibold'>
              Access Type
            </h3>
            <p className='text-gray-600'>{accessTypes.userAccess}</p>
            <div className='mb-4 flex items-center gap-2'>
              <Input
                type={showPassword ? 'text' : 'password'}
                value={accessTypes.password}
                readOnly
                className='w-56 p-2 text-gray-600'
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className='text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline'
              >
                {showPassword ? 'Hide Password' : 'Show Password'}
              </button>
            </div>
          </div>
          <div className='border-b'>
            <h3 className='mt-6 mb-2 text-lg font-semibold'>Role</h3>
            <div className='w-full overflow-x-auto'>
              <Table className='mb-4 min-w-[720px]'>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Number of Users</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Creation Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Software Engineer</TableCell>
                    <TableCell>25</TableCell>
                    <TableCell>read, write, delete</TableCell>
                    <TableCell>2023-02-15</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
          <div>
            <h3 className='mt-6 mb-2 text-lg font-semibold'>
              Custom Permission
            </h3>
            <div className='w-full overflow-x-auto'>
              <Table className='min-w-[640px]'>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    <TableHead>Permissions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {permissionList.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.module}</TableCell>
                      <TableCell>{item.permissions.join(', ')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
      <div className='border-b'>
        <h3 className='mb-2 text-lg font-semibold'>User Details</h3>
        <div className='w-full overflow-x-auto'>
          <Table className='min-w-[640px]'>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Position</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userList.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.department}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <h3 className='mt-6 mb-2 border-t pt-4 text-lg font-semibold'>
          Access Type
        </h3>
        <p className='text-gray-600'>{accessTypes.userAccess}</p>
        <div className='flex items-center gap-2'>
          <Input
            type={showPassword ? 'text' : 'password'}
            value={accessTypes.password}
            readOnly
            className='w-56 p-2 text-gray-600'
          />
          <button
            onClick={() => setShowPassword(!showPassword)}
            className='text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline'
          >
            {showPassword ? 'Hide Password' : 'Show Password'}
          </button>
        </div>
      </div>
      <div className='border-b'>
        <h3 className='mb-2 text-lg font-semibold'>Department</h3>
        <div className='w-full overflow-x-auto'>
          <Table className='mb-4 min-w-[640px]'>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Number of Users</TableHead>
                <TableHead>Creation Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Engineering</TableCell>
                <TableCell>25</TableCell>
                <TableCell>2023-02-15</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
      <div>
        <h3 className='mt-6 mb-2 text-lg font-semibold'>Permission</h3>
        <div className='w-full overflow-x-auto'>
          <Table className='min-w-[640px]'>
            <TableHeader>
              <TableRow>
                <TableHead>Module</TableHead>
                <TableHead>Permissions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissionList.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.module}</TableCell>
                  <TableCell>{item.permissions.join(', ')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default ReviewDetail;
