'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const departments = [
  { id: '1', name: 'Sales' },
  { id: '2', name: 'Marketing' },
  { id: '3', name: 'Engineering' },
  { id: '4', name: 'Human Resources' },
  { id: '5', name: 'Finance' },
];

const DepartmentForm = () => {
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [manager, setManager] = useState('');

  return (
    <div className='flex flex-col gap-4'>
      <div className='space-y-1'>
        <Label className='text-sm font-medium text-gray-700'>Department</Label>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'
        >
          <option value=''>Select department</option>
          {departments.map((dept) => (
            <option
              key={dept.id}
              value={dept.id}
            >
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      <div className='space-y-1'>
        <Label className='text-sm font-medium text-gray-700'>Position</Label>
        <Input
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder='Enter position'
        />
      </div>

      <div className='space-y-1'>
        <Label className='text-sm font-medium text-gray-700'>Manager</Label>
        <Input
          value={manager}
          onChange={(e) => setManager(e.target.value)}
          placeholder='Enter manager name'
        />
      </div>
    </div>
  );
};

export default DepartmentForm;

