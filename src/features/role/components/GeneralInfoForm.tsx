import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export interface GeneralInfoValue {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
}

interface GeneralInfoFormProps {
  value: GeneralInfoValue;
  onChange: (value: GeneralInfoValue) => void;
  disableCode?: boolean;
}

const GeneralInfoForm: React.FC<GeneralInfoFormProps> = ({
  value,
  onChange,
  disableCode = false,
}) => {
  const set = <K extends keyof GeneralInfoValue>(
    key: K,
    val: GeneralInfoValue[K],
  ) => onChange({ ...value, [key]: val });

  return (
    <div className='flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='space-y-1'>
        <Label htmlFor='role-code'>Role Code *</Label>
        <Input
          id='role-code'
          value={value.code}
          onChange={(e) => set('code', e.target.value)}
          placeholder='e.g. ADMIN'
          disabled={disableCode}
          className={
            disableCode ? 'cursor-not-allowed bg-gray-100 text-gray-500' : ''
          }
        />
        {disableCode && (
          <p className='text-xs text-gray-400'>
            Role code cannot be changed after creation.
          </p>
        )}
      </div>
      <div className='space-y-1'>
        <Label htmlFor='role-name'>Role Name *</Label>
        <Input
          id='role-name'
          value={value.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder='Enter role name'
        />
      </div>
      <div className='space-y-1'>
        <Label htmlFor='role-description'>Description</Label>
        <textarea
          id='role-description'
          value={value.description}
          onChange={(e) => set('description', e.target.value)}
          className='w-full rounded-md border border-gray-300 p-2 text-sm'
          rows={3}
          placeholder='Enter role description'
        />
      </div>
      <div className='flex items-center gap-3'>
        <Label>Active</Label>
        <Switch
          checked={value.isActive}
          onCheckedChange={(v) => set('isActive', v)}
        />
      </div>
    </div>
  );
};

export default GeneralInfoForm;

