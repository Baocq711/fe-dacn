'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Pencil } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';

const roleData = {
  name: 'Admin',
  description: 'Administrator role with full permissions',
  permissions: [
    'manage_users',
    'manage_roles',
    'view_reports',
    // ...other permissions
  ],
  assignedUsers: [
    {
      id: 1,
      img: '/path/to/john-doe.jpg',
      name: 'John Doe',
      email: 'john.doe@example.com',
      assgnDate: '2024-01-15',
    },
    {
      id: 2,
      img: '/path/to/jane-smith.jpg',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      assgnDate: '2024-01-16',
    },
  ],
};

const ReviewDetails = () => {
  const router = useRouter();

  return (
    <div className='flex w-full flex-col gap-6 lg:flex-row'>
      <div className='w-full rounded-lg bg-white p-6 lg:w-1/2'>
        <div className='flex h-full flex-col gap-4'>
          <div className='flex w-full items-start justify-between border-b'>
            <div>
              <h2 className='mb-2 text-lg font-semibold'>{roleData.name}</h2>
              <p className='text-md text-muted-foreground mb-6'>
                <span className='font-medium'>Description:</span>{' '}
                {roleData.description}
              </p>
            </div>
            <div className='flex items-start'>
              <button
                onClick={() => router.push('/admin/roles/add')}
                className='flex items-center gap-2 rounded bg-none px-4 py-2 text-[#ff786cff] underline hover:text-orange-600'
              >
                <Pencil className='h-4 w-4' />

                <span>Edit</span>
              </button>
            </div>
          </div>
          <div className='flex flex-col'>
            <h2 className='text-md mt-6 mb-2 font-medium'>Assigned Users</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Assigned Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleData.assignedUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className='flex items-center gap-3'>
                        <Image
                          src={user.img}
                          alt={user.name}
                          width={32}
                          height={32}
                          className='mr-2 h-8 w-8 rounded-full'
                        />
                        <p className='text-sm font-medium'>{user.name}</p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <p className='text-muted-foreground text-sm'>
                        {user.assgnDate}
                      </p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <div className='w-full rounded-lg bg-white p-6 lg:w-1/2'>
        <div className='mb-6 flex w-full items-start justify-between border-b'>
          <h3 className='text-md mb-4 font-semibold'>Role Permissions</h3>

          <div className='flex items-start'>
            <button
              onClick={() => router.push('/admin/roles/add?step=permissions')}
              className='flex items-center gap-2 rounded bg-none px-4 py-2 text-[#ff786cff] underline hover:text-orange-600'
            >
              <Pencil className='h-4 w-4' />

              <span>Edit</span>
            </button>
          </div>
        </div>
        <PermissionList permissions={roleData.permissions} />
      </div>
    </div>
  );
};

export default ReviewDetails;

function PermissionList({ permissions }: { permissions: string[] }) {
  const [state, setState] = useState<Record<string, boolean>>(() =>
    permissions.reduce(
      (acc, p) => {
        acc[p] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    ),
  );

  const toggle = (key: string, next: boolean) => {
    setState((s) => ({ ...s, [key]: next }));
  };

  return (
    <div className='flex flex-col gap-2'>
      {permissions.map((perm) => (
        <div
          key={perm}
          className='flex items-center justify-between'
        >
          <span className='text-md text-gray-700'>{perm}</span>
          <Switch
            checked={!!state[perm]}
            onCheckedChange={(c) => toggle(perm, Boolean(c))}
          />
        </div>
      ))}
    </div>
  );
}
