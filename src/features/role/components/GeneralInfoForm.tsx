import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
        <Label htmlFor='role-code'>Mã vai trò *</Label>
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
            Mã vai trò không thể được thay đổi sau khi tạo.
          </p>
        )}
      </div>
      <div className='space-y-1'>
        <Label htmlFor='role-name'>Tên vai trò *</Label>
        <Input
          id='role-name'
          value={value.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder='Nhập tên vai trò'
        />
      </div>
      <div className='space-y-1'>
        <Label htmlFor='role-description'>Mô tả</Label>
        <textarea
          id='role-description'
          value={value.description}
          onChange={(e) => set('description', e.target.value)}
          className='w-full rounded-md border border-gray-300 p-2 text-sm'
          rows={3}
          placeholder='Nhập mô tả vai trò'
        />
      </div>
      <div className='flex items-center gap-3'>
        <Label>Active</Label>
        <button
          type='button'
          onClick={() => set('isActive', !value.isActive)}
          className={`relative inline-flex h-6 w-12 items-center rounded-full px-1 transition-colors ${
            value.isActive ? 'bg-[#ff786cff]' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              value.isActive ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
};

export default GeneralInfoForm;
