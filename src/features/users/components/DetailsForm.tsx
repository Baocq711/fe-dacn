'use client';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, PlusIcon, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { useRef, useState } from 'react';

const managerList = [
  { id: 'm1', img: '/path/to/alice.jpg', name: 'Alice Johnson' },
  { id: 'm2', img: '/path/to/bob.jpg', name: 'Bob Smith' },
  { id: 'm3', img: '/path/to/charlie.jpg', name: 'Charlie Brown' },
];

const UserDetailsForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [accessType, setAccessType] = useState<'auto' | 'custom'>('auto');
  const nextUserIdRef = useRef(1);
  const [users, setUsers] = useState(() => [
    { id: 'u-0', name: '', email: '', position: '' },
  ]);
  const [_managers] = useState(managerList);
  const [_managerQuery, _setManagerQuery] = useState('');
  const [_selectedManager, _setSelectedManager] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState(''); // eslint-disable-line @typescript-eslint/no-unused-vars

  const addUser = () => {
    const nextId = nextUserIdRef.current;
    nextUserIdRef.current += 1;
    setUsers((prev) => [
      ...prev,
      { id: `u-${nextId}`, name: '', email: '', position: '' },
    ]);
  };

  const removeUser = (index: number) => {
    setUsers((prev) => {
      const next = prev.filter((_, i) => i !== index);
      // collapse (prune) fully empty rows
      const pruned = next.filter(
        (u) =>
          (u.name && u.name.trim()) ||
          (u.email && u.email.trim()) ||
          (u.position && u.position.trim()),
      );
      if (pruned.length === 0)
        return [{ id: 'u-0', name: '', email: '', position: '' }];
      return pruned;
    });
  };

  const updateUser = (
    index: number,
    field: 'name' | 'email' | 'position',
    value: string,
  ) => {
    setUsers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  return (
    <div className='rounded-lg bg-white p-4'>
      <h2 className='mb-2 text-xl font-semibold'>General Information</h2>
      <p className='text-gray-600'>
        You can add multiple users at once with the same access type and
        permissions.
      </p>
      <div className='mt-4 grid grid-cols-1 md:grid-cols-2'>
        <div className='flex flex-col'>
          <label className='mt-4 mb-1 block text-sm font-medium text-gray-700'>
            Start date
          </label>
          <Input
            type='date'
            name='startDate'
            id='startDate'
            className='mt-1 h-10 w-full rounded-md border-gray-300 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm md:max-w-xs'
          />
        </div>
        <div className='flex flex-col'>
          <label className='mt-4 mb-1 block text-sm font-medium text-gray-700'>
            End date (optional)
          </label>
          <Input
            type='date'
            name='endDate'
            id='endDate'
            className='mt-1 h-10 w-full rounded-md border-gray-300 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm md:max-w-xs'
          />
        </div>
      </div>

      <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-3'>
        {(() => {
          const list = users.map((u, i) => ({ ...u, _idx: i }));
          const filtered = searchTerm.trim()
            ? list.filter((u) => {
                const q = searchTerm.toLowerCase();
                return (
                  (u.name || '').toLowerCase().includes(q) ||
                  (u.email || '').toLowerCase().includes(q) ||
                  (u.position || '').toLowerCase().includes(q)
                );
              })
            : list;
          if (filtered.length === 0 && searchTerm.trim()) {
            return (
              <div className='text-sm text-gray-500 md:col-span-3'>
                No users found.
              </div>
            );
          }
          return filtered.map((user) => (
            <div
              key={user.id}
              className='grid grid-cols-1 items-start gap-4 md:col-span-3 md:grid-cols-[1fr_1fr_1fr_auto]'
            >
              <div className='flex flex-col'>
                <label
                  htmlFor={`name-${user.id}`}
                  className='mb-1 block text-sm font-medium text-gray-700'
                >
                  Name
                </label>
                <Input
                  type='text'
                  id={`name-${user.id}`}
                  name={`name-${user.id}`}
                  value={user.name}
                  onChange={(e) =>
                    updateUser(user._idx, 'name', e.target.value)
                  }
                  className='mt-1 block h-10 w-full rounded-md border-gray-300 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm'
                  placeholder="Enter user's name"
                />
              </div>
              <div className='flex flex-col'>
                <label
                  htmlFor={`email-${user.id}`}
                  className='mb-1 block text-sm font-medium text-gray-700'
                >
                  Email
                </label>
                <Input
                  type='email'
                  id={`email-${user.id}`}
                  name={`email-${user.id}`}
                  value={user.email}
                  onChange={(e) =>
                    updateUser(user._idx, 'email', e.target.value)
                  }
                  className='mt-1 block h-10 w-full rounded-md border-gray-300 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm'
                  placeholder="Enter user's email"
                />
              </div>
              <div className='flex flex-col'>
                <label
                  htmlFor={`position-${user.id}`}
                  className='mb-1 block text-sm font-medium text-gray-700'
                >
                  Position
                </label>
                <Input
                  type='text'
                  id={`position-${user.id}`}
                  name={`position-${user.id}`}
                  value={user.position}
                  onChange={(e) =>
                    updateUser(user._idx, 'position', e.target.value)
                  }
                  className='mt-1 block h-10 w-full rounded-md border-gray-300 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm'
                  placeholder="Enter user's position"
                />
              </div>
              <div className='flex items-start md:items-center md:justify-end'>
                <button
                  type='button'
                  onClick={() => removeUser(user._idx)}
                  className='mt-8 rounded p-2 text-gray-400 hover:text-red-500'
                >
                  <Trash2 className='h-4 w-4' />
                </button>
              </div>
            </div>
          ));
        })()}

        <div className='flex w-full flex-col items-start md:col-span-4'>
          <Button
            variant='link'
            className='mt-2 w-auto'
            onClick={addUser}
          >
            <PlusIcon className='h-6 w-6 cursor-pointer text-gray-400' />
            Add Another User
          </Button>
        </div>

        <div className='flex w-full flex-col md:col-span-4'>
          <h2 className='mt-4 mb-2 border-t pt-4 text-xl font-semibold'>
            Access Type
          </h2>
          <p className='mb-4 text-gray-600'>
            Choose how the user will access their account. You can select
            auto-generated password or set a custom password.
          </p>
        </div>
        {/* console password */}
        <div className='flex w-full flex-col gap-3 md:col-span-4'>
          <RadioGroup
            value={accessType}
            onValueChange={(value) => setAccessType(value as 'auto' | 'custom')}
            className='flex w-full flex-col gap-3'
          >
            <div className='flex w-full items-start md:items-center md:gap-4'>
              <div className='flex items-start md:w-36 md:items-center'>
                <RadioGroupItem value='auto' id='accessTypeAuto' className='mt-1 mr-3 md:mt-0' />
                <label htmlFor='accessTypeAuto' className='text-sm font-medium text-gray-700'>
                  <span>Auto-generated</span>
                  <br />
                  <span>Password</span>
                </label>
              </div>
              {accessType === 'auto' && (
                <Input
                  type='text'
                  id='autoPassword'
                  name='autoPassword'
                  className='mt-1 h-10 w-full cursor-not-allowed rounded-md border-gray-300 bg-gray-100 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm md:max-w-xs md:flex-1'
                  placeholder="Auto-generated password will be sent to the user's email"
                  disabled
                />
              )}
            </div>

            <div className='relative flex w-full items-start md:items-center md:gap-4'>
              <div className='flex items-start md:w-36 md:items-center'>
                <RadioGroupItem value='custom' id='accessTypeCustom' className='mt-1 mr-3 md:mt-0' />
                <label htmlFor='accessTypeCustom' className='text-sm font-medium text-gray-700'>
                  <span>Custom</span>
                  <br />
                  <span>Password</span>
                </label>
              </div>
              {accessType === 'custom' && (
                <div className='relative mt-1 w-full md:max-w-xs md:flex-1'>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    id='customPassword'
                    name='customPassword'
                    className='h-10 w-full rounded-md border-gray-300 pr-10 pl-3 shadow-sm focus:border-orange-500 focus:ring-orange-500'
                    placeholder='Enter a custom password'
                  />
                  {showPassword ? (
                    <EyeOff
                      onClick={() => setShowPassword(false)}
                      className='absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 transform cursor-pointer text-gray-400'
                    />
                  ) : (
                    <Eye
                      onClick={() => setShowPassword(true)}
                      className='absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 transform cursor-pointer text-gray-400'
                    />
                  )}
                </div>
              )}
            </div>
          </RadioGroup>
          {accessType === 'custom' && (
            <div className='mt-2 md:ml-36'>
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='requirePasswordChange'
                  className='mr-2'
                />
                <label
                  htmlFor='requirePasswordChange'
                  className='text-sm font-medium text-gray-700'
                >
                  Require user to change password on first signIn
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetailsForm;
