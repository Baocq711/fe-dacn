'use client';

import { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AttributeFormProps {
  value: Record<string, string>;
  onChange: (attrs: Record<string, string>) => void;
}

export default function AttributeForm({ value, onChange }: AttributeFormProps) {
  const [collapsed, setCollapsed] = useState(false);

  const entries = Object.entries(value);

  const updateKey = (oldKey: string, newKey: string) => {
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(value)) {
      next[k === oldKey ? newKey : k] = v;
    }
    onChange(next);
  };

  const updateValue = (key: string, newVal: string) => {
    onChange({ ...value, [key]: newVal });
  };

  const remove = (key: string) => {
    const next = { ...value };
    delete next[key];
    onChange(next);
  };

  const add = () => {
    const key = `thuoc_tinh_${Date.now()}`;
    onChange({ ...value, [key]: '' });
  };

  return (
    <div className='mt-6 flex flex-col gap-4 rounded-lg bg-white p-6'>
      <div className='flex items-center justify-between font-medium'>
        <span>Thuộc tính sản phẩm</span>
        <button
          type='button'
          onClick={() => setCollapsed(!collapsed)}
          className='rounded p-1 hover:bg-gray-100'
        >
          <ChevronDown
            className={`size-5 transition-transform ${collapsed ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {!collapsed && (
        <div className='space-y-3'>
          <p className='text-sm text-gray-500'>
            Thêm các thuộc tính như màu sắc, chất liệu… Các thuộc tính này sẽ
            được dùng khi thêm biến thể sản phẩm.
          </p>

          {entries.map(([k, v]) => (
            <div
              key={k}
              className='flex items-end gap-2'
            >
              <div className='flex-1 space-y-1'>
                <Label className='text-xs text-gray-500'>Tên thuộc tính</Label>
                <Input
                  value={k}
                  placeholder='VD: color, size, material'
                  onChange={(e) => updateKey(k, e.target.value)}
                />
              </div>
              <div className='flex-1 space-y-1'>
                <Label className='text-xs text-gray-500'>Giá trị</Label>
                <Input
                  value={v}
                  placeholder='VD: red, M, cotton'
                  onChange={(e) => updateValue(k, e.target.value)}
                />
              </div>
              <button
                type='button'
                onClick={() => remove(k)}
                className='mb-0.5 rounded p-2 text-red-500 hover:bg-red-50'
              >
                <Trash2 className='size-4' />
              </button>
            </div>
          ))}

          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={add}
          >
            <Plus className='mr-1 size-4' />
            Thêm thuộc tính
          </Button>
        </div>
      )}
    </div>
  );
}
