'use client';

import React, { use, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { getUserById } from '@/lib/mockData/mockUsers';
import { Eye, EyeOff, RefreshCcw, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ResetPasswordForm from '@/features/auth/components/ResetPasswordForm';
import roleData from '@/lib/mockData/mockRole';
export default function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);
  const user = getUserById(id);

  // derive initial department from user data (match by id or name fragment)

  const [name, setName] = useState(user?.name);
  const [email, setEmail] = useState(user?.email);
  const [phone, setPhone] = useState(user?.phone);
  const [status, setStatus] = useState(user?.status);
  const [password, setPassword] = useState(user?.password);
  const [openReset, setOpenReset] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [editingEndDate, setEditingEndDate] = useState(false);
  const [endDate, setEndDate] = useState(user?.endDate || '');

  if (!user) {
    return (
      <div className='p-6'>
        <h1 className='text-xl font-semibold'>User not found</h1>
      </div>
    );
  }
  return (
    <div className='mt-6 flex gap-6 rounded-lg bg-white px-4 py-6 shadow'>
      <div className='w-full'>
        <div className='mt-1 flex items-center gap-2'>
          <h1 className='text-2xl font-semibold'>Edit {user.name}</h1>
          <span
            className={`cursor-pointer rounded-xl px-3 py-1 text-sm font-medium ${
              status === 'Active'
                ? 'bg-green-200 text-green-800'
                : 'bg-red-200 text-red-800'
            }`}
            onClick={() =>
              setStatus(status === 'Active' ? 'Inactive' : 'Active')
            }
          >
            {status}
          </span>
          <div className='ml-auto flex justify-between gap-8 text-sm text-gray-500'>
            <label className='font-semibold'>
              Start Date:{' '}
              <span className='text-gray-800'>{user.startDate}</span>
            </label>
            <div className='ml-4'>
              <span className='font-semibold'>End Date: </span>

              {!editingEndDate ? (
                <span
                  onClick={() => setEditingEndDate(true)}
                  className='cursor-pointer text-gray-600 hover:text-[#ff786cff]'
                >
                  {endDate || 'N/A'}
                </span>
              ) : (
                <Input
                  type='date'
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  onBlur={() => setEditingEndDate(false)}
                  className='ml-2 h-8 w-40 p-1 text-sm'
                  autoFocus
                />
              )}
            </div>
          </div>
        </div>
        <div className='flex items-center gap-4 p-4'>
          <Image
            src={user.img}
            alt={user.name}
            width={96}
            height={96}
            className='mb-4 h-24 w-24 rounded-full object-cover'
          />
          {/* <button className='px-3 py-1 text-sm text-white bg-[#ff786cff] hover:bg-orange-600 relative rounded-md transition-colors duration-200'>
                        <Upload className='inline-block mr-1 w-4 h-4' />
                        Change Photo
                    </button> */}
          <Input
            type='file'
            id='file-upload'
            className='hidden'
          />
          <Label
            htmlFor='file-upload'
            className='relative cursor-pointer rounded-md bg-[#ff786cff] px-3 py-1 text-sm text-white transition-colors duration-200 hover:bg-[#ff786cff]/90'
          >
            <Upload className='mr-1 inline-block h-4 w-4' />
            Change Photo
          </Label>
        </div>
        <div className='mb-4 grid grid-cols-2 gap-4 p-4'>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>
              Employee ID
            </Label>
            <Input
              className='mt-1 h-10 text-gray-800'
              value={user.employeeId}
              readOnly
            />
          </div>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>Role</Label>
            <Select
              value={user.role}
              onValueChange={(value) => {
                // For simplicity, we won't implement actual role change logic here
                alert(
                  `Role changed to ${value} (not really, this is just a demo)`,
                );
              }}
            >
              <SelectTrigger className='mt-1 h-10 text-gray-800'>
                <SelectValue placeholder='Select role' />
              </SelectTrigger>
              <SelectContent>
                {roleData.map((role) => (
                  <SelectItem
                    key={role.id}
                    value={role.name}
                  >
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className='mb-4 grid grid-cols-1 gap-4 p-4 md:grid-cols-2'>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>Name</Label>
            <Input
              className='mt-1 h-10 text-gray-800'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>
              Password
            </Label>

            <div className='mt-1 flex items-center gap-2'>
              <div className='flex h-10 flex-1 items-center rounded-md border p-2'>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  className='h-10 flex-1 border-0 p-0 text-gray-800 shadow-none focus-visible:ring-0'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  readOnly
                />
                <Button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  variant='ghost'
                  size='icon'
                  className='h-8 w-8 text-gray-400 hover:text-gray-600'
                >
                  {showPassword ? (
                    <EyeOff className='h-5 w-5' />
                  ) : (
                    <Eye className='h-5 w-5' />
                  )}
                </Button>
              </div>

              <Button
                type='button'
                onClick={() => setOpenReset(true)}
                className='flex h-8 items-center gap-1 rounded-md bg-[#ff786cff] px-2 text-white hover:bg-[#ff786cff]/90'
              >
                <RefreshCcw className='h-4 w-4' />
                Reset
              </Button>
            </div>
          </div>
        </div>
        <div className='mb-4 grid grid-cols-1 gap-4 p-4 md:grid-cols-2'>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>Phone</Label>
            <Input
              className='mt-1 h-10 text-gray-800'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className='flex flex-col'>
            <Label className='text-sm font-medium text-gray-700'>Email</Label>
            <Input
              className='mt-1 h-10 text-gray-800'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        <div className='mt-6 flex justify-end gap-2 p-4'>
          <Button
            variant='secondary'
            className='mr-2'
            onClick={() => router.push(`/admin/user/`)}
          >
            Cancel
          </Button>
          <Button className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'>
            Save Changes
          </Button>
        </div>
      </div>
      <Dialog
        open={openReset}
        onOpenChange={setOpenReset}
      >
        <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
          </DialogHeader>
          <div className='p-2'>
            <ResetPasswordForm />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
