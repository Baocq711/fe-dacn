'use client';
import Image from 'next/image';
import type React from 'react';
import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  GripHorizontal,
  Plus,
  Trash2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type AttributeRow = {
  id: string;
  value: string;
  image?: File | null;
  imagePreview?: string;
  description?: string;
};

// Single attribute group with independent rows and drag support
const AttributeGroup = ({
  title,
  withImage = false,
  triggerAttribute,
}: {
  title: string;
  withImage?: boolean;
  triggerAttribute?: string;
}) => {
  const [rows, setRows] = useState<AttributeRow[]>([
    { id: crypto.randomUUID(), value: '', description: '' },
  ]);
  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [attribute, setAttribute] = useState<string>('');

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: crypto.randomUUID(), value: '', description: '' },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedRowId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedRowId || draggedRowId === targetId) return;

    const draggedIndex = rows.findIndex((row) => row.id === draggedRowId);
    const targetIndex = rows.findIndex((row) => row.id === targetId);

    const newRows = [...rows];
    const [draggedRow] = newRows.splice(draggedIndex, 1);
    newRows.splice(targetIndex, 0, draggedRow);

    setRows(newRows);
  };

  const handleDragEnd = () => {
    setDraggedRowId(null);
  };

  return (
    <div className='mt-3 space-y-4'>
      <div className='flex items-end gap-4'>
        <div className='flex-1'>
          <Label className='mb-2 text-gray-500'>{title}</Label>
          <Select
            value={attribute || undefined}
            onValueChange={setAttribute}
          >
            <SelectTrigger className='w-full'>
              <SelectValue placeholder='Select an option' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='size'>Size</SelectItem>
              <SelectItem value='color'>Color</SelectItem>
              <SelectItem value='option3'>Option 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <button
          type='button'
          className='text-primary rounded px-4 py-2 whitespace-nowrap transition hover:bg-red-50 hover:text-red-700'
        >
          Remove Attribute
        </button>
      </div>

      {/* Conditionally render table based on triggerAttribute when provided */}
      {(!triggerAttribute || attribute === triggerAttribute) && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              <TableHead>Value</TableHead>
              <TableHead>
                {withImage && attribute === 'color' ? 'Image' : 'Description'}
              </TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                draggable
                onDragStart={(e) => handleDragStart(e, row.id)}
                onDragOver={(e) => handleDragOver(e, row.id)}
                onDragEnd={handleDragEnd}
                className={`transition-opacity ${draggedRowId === row.id ? 'opacity-50' : ''}`}
              >
                <TableCell className='text-center'>
                  <GripHorizontal className='inline-block size-4 cursor-move' />
                </TableCell>

                <TableCell>
                  <Input
                    placeholder='Value'
                    value={row.value}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, value: e.target.value } : r,
                        ),
                      )
                    }
                  />
                </TableCell>

                <TableCell>
                  {withImage && attribute === 'color' ? (
                    <div className='flex items-center gap-2'>
                      <Input
                        type='file'
                        accept='image/*'
                        id={`image-${row.id}`}
                        className='hidden'
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const previewUrl = URL.createObjectURL(file);
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id
                                ? {
                                    ...r,
                                    image: file,
                                    imagePreview: previewUrl,
                                  }
                                : r,
                            ),
                          );
                        }}
                      />
                      {!row.imagePreview && (
                        <label
                          htmlFor={`image-${row.id}`}
                          className='cursor-pointer rounded border px-2 py-1 text-xs hover:bg-gray-100'
                        >
                          Upload
                        </label>
                      )}
                      {row.imagePreview && (
                        <label
                          htmlFor={`image-${row.id}`}
                          className='cursor-pointer'
                        >
                          <Image
                            src={row.imagePreview}
                            alt='preview'
                            width={40}
                            height={40}
                            className='h-10 w-10 rounded border object-cover hover:opacity-80'
                            title='Click to change image'
                            unoptimized
                          />
                        </label>
                      )}
                    </div>
                  ) : (
                    <Input
                      placeholder='Description'
                      value={row.description}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id
                              ? { ...r, description: e.target.value }
                              : r,
                          ),
                        )
                      }
                    />
                  )}
                </TableCell>

                <TableCell className='text-center'>
                  <button
                    type='button'
                    onClick={() => removeRow(row.id)}
                  >
                    <Trash2 className='size-4' />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {(!triggerAttribute || attribute === triggerAttribute) && (
        <button
          type='button'
          onClick={addRow}
          className='text-primary flex items-center gap-2 px-2 py-1 transition hover:text-red-700'
        >
          <Plus className='size-4' />
          <span>Add</span>
        </button>
      )}
    </div>
  );
};

const AttributeForm = () => {
  const [isCategoryCollapsed, setIsCategoryCollapsed] = useState(false);

  return (
    <form className='space-y-6 rounded-lg bg-white p-6'>
      {/* Header  */}
      <div className='mb-4 flex items-center justify-between font-medium'>
        <div className='flex items-center gap-2'>
          Attributes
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
        <div className='space-y-6'>
          <AttributeGroup
            title='Attribute 1'
            withImage
          />
          <AttributeGroup
            title='Attribute 2'
            triggerAttribute='size'
          />
        </div>
      )}
    </form>
  );
};

export default AttributeForm;
