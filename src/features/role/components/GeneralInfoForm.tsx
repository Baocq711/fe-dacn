import React, { useState } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CirclePlus, Search } from 'lucide-react';

const availableUsers = [
  {
    id: 1,
    img: '/path/to/alice.jpg',
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
  },
  {
    id: 2,
    img: '/path/to/bob.jpg',
    name: 'Bob Smith',
    email: 'bob.smith@example.com',
  },
  {
    id: 3,
    img: '/path/to/charlie.jpg',
    name: 'Charlie Brown',
    email: 'charlie.brown@example.com',
  },
];
const _levelAccessOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'sales', label: 'Sales' },
  { value: 'accountant', label: 'Accountant' },
];

type User = { id: number; img: string; name: string; email: string };

const GeneralInfoForm = () => {
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');

  const handleAddUser = (user: User) => {
    setSelectedUsers((prev) =>
      prev.find((u) => u.id === user.id) ? prev : [...prev, user],
    );
  };

  const handleRemoveUser = (id: number) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <form>
      <div className='flex flex-col gap-4 rounded-lg bg-white p-6'>
        <Label className='mt-4'>Role Name</Label>
      <Input
          type='text'
          id='roleName'
          name='roleName'
        className='mt-1 w-full'
          placeholder='Enter role name'
        />
        <Label className='mt-4'>Description</Label>
        <textarea
          id='description'
          name='description'
          className='mt-1 w-full rounded-md border border-gray-300 p-2'
          placeholder='Enter role description'
        />
      </div>
      <div className='mt-6 flex flex-col gap-4 rounded-lg bg-white p-6'>
        <h3 className='text-md font-semibold'>Add Users</h3>
        {/* User selection component (e.g., multi-select dropdown) */}
        <div className='relative'>
          <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
          <Input
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search users...'
            className='mt-1 w-full pl-8'
          />
        </div>
        <div className='flex flex-col gap-4 lg:flex-row'>
          {/* left panel for available users */}
          <div className='w-full rounded-lg border border-gray-300 lg:w-1/2'>
            <h4 className='mb-2 p-3 font-medium'>Available Users</h4>
            {(() => {
              const q = query.trim().toLowerCase();
              const filtered = q
                ? availableUsers.filter(
                    (u) =>
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q),
                  )
                : availableUsers;

              if (filtered.length === 0) {
                return (
                  <p className='p-4 text-sm text-gray-500'>No users found.</p>
                );
              }

              return filtered.map((user) => {
                const isSelected = selectedUsers.some((u) => u.id === user.id);
                return (
                  <div
                    key={user.id}
                    onClick={isSelected ? undefined : () => handleAddUser(user)}
                    className={`flex items-center justify-between p-3 ${isSelected ? '' : 'cursor-pointer hover:bg-gray-50'}`}
                  >
                    <div className='flex items-center gap-3'>
                      <Image
                        src={user.img}
                        alt={user.name}
                        width={40}
                        height={40}
                        className='h-10 w-10 rounded-full'
                      />
                      <div>
                        <p className='font-medium'>{user.name}</p>
                        <p className='text-sm text-gray-500'>{user.email}</p>
                      </div>
                    </div>
                    {isSelected ? (
                      <span className='px-2 py-1 text-sm text-gray-600'>
                        Added
                      </span>
                    ) : (
                      <button
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddUser(user);
                        }}
                        className='rounded bg-none px-2 py-1 text-[#ff786cff] transition-colors hover:text-orange-600'
                      >
                        <CirclePlus className='size-6' />
                      </button>
                    )}
                  </div>
                );
              });
            })()}
          </div>

          {/* right panel for selected users  */}
          <div className='w-full rounded-lg border border-gray-300 p-3 lg:w-1/2'>
            <h4 className='mb-2 font-medium'>Selected Users</h4>
            {selectedUsers.length === 0 ? (
              <p className='text-sm text-gray-500'>No users selected.</p>
            ) : (
              <div className='space-y-2'>
                {selectedUsers.map((u) => (
                  <div
                    key={u.id}
                    className='flex items-center justify-between rounded bg-gray-50 p-2'
                  >
                    <div className='flex items-center gap-3'>
                      <Image
                        src={u.img}
                        alt={u.name}
                        width={32}
                        height={32}
                        className='h-8 w-8 rounded-full'
                      />
                      <div>
                        <p className='text-sm font-medium'>{u.name}</p>
                        <p className='text-xs text-gray-500'>{u.email}</p>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => handleRemoveUser(u.id)}
                      className='text-sm text-red-500 hover:text-red-700'
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

export default GeneralInfoForm;
