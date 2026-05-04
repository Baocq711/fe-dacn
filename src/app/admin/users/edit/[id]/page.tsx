'use client';

import React, { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  listRoles,
  assignRoleToUser,
} from '@/features/role/services/role.service';
import type { Role } from '@/features/role/types/role.types';

export default function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id: userId } = use(params);

  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listRoles({ limit: 100 })
      .then((res) => setRoles(res.roles ?? []))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : 'Failed to load roles',
        ),
      );
  }, []);

  const handleSave = async () => {
    if (!selectedRoleId) {
      toast.error('Please select a role');
      return;
    }
    setSaving(true);
    try {
      await assignRoleToUser(userId, selectedRoleId);
      toast.success('Role assigned successfully');
      router.push('/admin/users');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to assign role');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='mx-auto mt-6 flex max-w-lg gap-6 rounded-lg bg-white px-4 py-6 shadow'>
      <div className='w-full'>
        <h1 className='mb-1 text-2xl font-semibold'>Assign Role</h1>
        <p className='mb-6 text-sm text-gray-500'>User ID: {userId}</p>

        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1'>
            <Label>Role</Label>
            <Select
              value={selectedRoleId}
              onValueChange={setSelectedRoleId}
            >
              <SelectTrigger className='h-10'>
                <SelectValue placeholder='Select a role...' />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem
                    key={r.roleId}
                    value={r.roleId}
                  >
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='mt-4 flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={() => router.push('/admin/users')}
            >
              Cancel
            </Button>
            <Button
              className='bg-[#ff786cff] text-white hover:bg-orange-600'
              onClick={handleSave}
              disabled={saving || !selectedRoleId}
            >
              {saving ? 'Saving...' : 'Assign Role'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
