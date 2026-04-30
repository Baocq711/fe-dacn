'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, ProductFormValues } from '../schemas/product.schema';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import RichTextEditor from '@/components/ui/rich-text-editor';
import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const categories = [
  { id: '1', name: 'Áo thun' },
  { id: '2', name: 'Quần jeans' },
  { id: '3', name: 'Áo khoác' },
  { id: '4', name: 'Váy đầm' },
  { id: '5', name: 'Phụ kiện' },
];

export default function ProductGeneralInfo() {
  const [isCategoryCollapsed, setIsCategoryCollapsed] = useState(false);
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  const {} = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { title: '', brand: '', category: '', description: '' },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('FORM DATA:', { title, brand, category, description });
  };

  return (
    <form
      onSubmit={onSubmit}
      className='flex flex-col gap-4 rounded-lg bg-white p-6'
    >
      {/* Header */}
      <div className='flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          General Information
          <CheckCircle2 className='size-6 text-green-600' />
        </div>

        <button
          type='button'
          onClick={() => setIsCategoryCollapsed(!isCategoryCollapsed)}
          className='rounded p-1 transition-transform hover:bg-gray-100'
        >
          <ChevronDown
            className={`size-5 transition-transform ${
              isCategoryCollapsed ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Collapsible content */}
      {!isCategoryCollapsed && (
        <div className='flex flex-col gap-4'>
          {/* Product Title */}
          <div className='space-y-1'>
            <Label className='text-gray-430'>Product Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='Enter product title'
            />
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {/* Brand */}
            <div className='space-y-1'>
              <Label className='text-gray-430'>Brand</Label>
              <Select
                value={brand || undefined}
                onValueChange={setBrand}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select brand' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='brand1'>Brand 1</SelectItem>
                  <SelectItem value='brand2'>Brand 2</SelectItem>
                  <SelectItem value='brand3'>Brand 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div className='space-y-1'>
              <Label className='text-gray-430'>Category</Label>
              <Select
                value={category || undefined}
                onValueChange={setCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select category' />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(
                    (cat: { id: string | number; name: string }) => (
                      <SelectItem
                        key={cat.id}
                        value={String(cat.id)}
                      >
                        {cat.name}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className='space-y-1'>
            <Label>Description</Label>
            <RichTextEditor
              value={description}
              onChange={setDescription}
            />
          </div>
        </div>
      )}
    </form>
  );
}
