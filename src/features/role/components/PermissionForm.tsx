'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { listPermissions } from '@/features/role/services/permission.service';
import type { Permission } from '@/features/role/types/role.types';

interface PermissionFormProps {
  value: string[];
  onChange: (ids: string[]) => void;
}

const PermissionForm: React.FC<PermissionFormProps> = ({ value, onChange }) => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResource, setActiveResource] = useState('');

  useEffect(() => {
    listPermissions({ limit: 200 })
      .then((res) => {
        const perms = res.permissions ?? [];
        setPermissions(perms);
        const first = [...new Set(perms.map((p) => p.resource))].sort()[0];
        if (first) setActiveResource(first);
      })
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : 'Failed to load permissions',
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const resources = [...new Set(permissions.map((p) => p.resource))].sort();

  const displayed = permissions.filter((p) => {
    const matchesResource = activeResource
      ? p.resource === activeResource
      : true;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = q
      ? p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
      : true;
    return matchesResource && matchesSearch;
  });

  const toggle = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...value, id]);
    } else {
      onChange(value.filter((v) => v !== id));
    }
  };

  const toggleAll = (checked: boolean) => {
    if (checked) {
      const newIds = displayed
        .map((p) => p.permissionId)
        .filter((id) => !value.includes(id));
      onChange([...value, ...newIds]);
    } else {
      const displayedIds = new Set(displayed.map((p) => p.permissionId));
      onChange(value.filter((id) => !displayedIds.has(id)));
    }
  };

  const allSelected =
    displayed.length > 0 &&
    displayed.every((p) => value.includes(p.permissionId));

  if (loading) {
    return <div className='p-6 text-gray-500'>Loading permissions...</div>;
  }

  return (
    <div className='flex w-full flex-col gap-4 lg:flex-row'>
      {/* Resource sidebar */}
      <div className='w-full rounded-lg bg-white p-6 lg:w-1/3'>
        <h3 className='mb-4 border-b pb-2 text-lg font-medium'>Resource</h3>
        <div className='flex flex-col space-y-2'>
          {resources.map((resource) => {
            const count = permissions.filter(
              (p) => p.resource === resource && value.includes(p.permissionId),
            ).length;
            const total = permissions.filter(
              (p) => p.resource === resource,
            ).length;
            return (
              <button
                key={resource}
                type='button'
                onClick={() => setActiveResource(resource)}
                className={`flex w-full items-center justify-between rounded px-4 py-2 text-left ${
                  activeResource === resource
                    ? 'bg-[#ff786cff] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className='capitalize'>{resource}</span>
                <span className='text-xs opacity-75'>
                  {count}/{total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Permissions panel */}
      <div className='w-full rounded-lg bg-white p-6 lg:w-2/3'>
        <div className='mb-4 flex items-center justify-between border-b pb-2'>
          <h3 className='text-lg font-medium capitalize'>
            {activeResource || 'All'} Permissions
          </h3>
          <div className='flex items-center gap-2 text-sm'>
            <span>Select All</span>
            <Switch
              checked={allSelected}
              onCheckedChange={toggleAll}
            />
          </div>
        </div>

        <div className='relative mb-3'>
          <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
          <Input
            className='pl-9'
            placeholder='Search permissions...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className='flex flex-col space-y-2'>
          {displayed.length === 0 ? (
            <p className='text-sm text-gray-500'>No permissions found.</p>
          ) : (
            displayed.map((perm) => (
              <div
                key={perm.permissionId}
                className='flex items-center justify-between rounded px-4 py-2 hover:bg-gray-50'
              >
                <div>
                  <p className='text-sm font-medium'>{perm.name}</p>
                  <p className='font-mono text-xs text-gray-400'>{perm.code}</p>
                </div>
                <Switch
                  checked={value.includes(perm.permissionId)}
                  onCheckedChange={(checked) =>
                    toggle(perm.permissionId, checked)
                  }
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PermissionForm;
