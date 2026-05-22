'use client';

import type React from 'react';
import {  useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  GripHorizontal,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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

interface AttributeFormProps {
  value: Record<string, string>;
  onChange: (attrs: Record<string, string>) => void;
}

type AttributeRow = {
  id: string;
  key: string;
  value: string;
};

type AttributeGroup = {
  id: string;
  attribute: string;
  rows: AttributeRow[];
};

const ATTRIBUTE_OPTIONS = [
  { value: 'size', label: 'Size' },
  { value: 'color', label: 'Color' },
  { value: 'material', label: 'Material' },
  { value: 'option3', label: 'Option 3' },
];

const createRow = (key = '', value = ''): AttributeRow => ({
  id: crypto.randomUUID(),
  key,
  value,
});

const createGroup = (
  attribute = '',
  rows: AttributeRow[] = [createRow()],
): AttributeGroup => ({
  id: crypto.randomUUID(),
  attribute,
  rows,
});

const rowsFromValue = (attrs: Record<string, string>): AttributeGroup[] => {
  const entries = Object.entries(attrs);
  if (entries.length === 0) {
    return [createGroup()];
  }

  return entries.map(([attribute, storedValue]) => {
    try {
      const parsed = JSON.parse(storedValue) as unknown;
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (item) =>
            item &&
            typeof item === 'object' &&
            'key' in item &&
            'value' in item,
        )
      ) {
        return createGroup(
          attribute,
          parsed.map((item) =>
            createRow(
              String((item as { key?: string }).key ?? ''),
              String((item as { value?: string }).value ?? ''),
            ),
          ),
        );
      }
    } catch {
      // Ignore non-JSON values and fall back to a single row.
    }

    return createGroup(attribute, [createRow('', storedValue)]);
  });
};

export default function AttributeForm({ value, onChange }: AttributeFormProps) {
  const [isCategoryCollapsed, setIsCategoryCollapsed] = useState(false);
  const [groups, setGroups] = useState<AttributeGroup[]>(() =>
    rowsFromValue(value),
  );
  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);

  const syncGroups = (nextGroups: AttributeGroup[]) => {
    const nextValue = nextGroups.reduce<Record<string, string>>(
      (acc, group) => {
        const attribute = group.attribute.trim();
        if (!attribute) {
          return acc;
        }

        const rows = group.rows
          .map((row) => ({
            key: row.key.trim(),
            value: row.value.trim(),
          }))
          .filter((row) => row.key || row.value);

        if (rows.length > 0) {
          acc[attribute] = JSON.stringify(rows);
        }
        return acc;
      },
      {},
    );

    setGroups(nextGroups);
    onChange(nextValue);
  };

  // const addRow = () => {
  //   const firstGroup = groups[0];
  //   if (!firstGroup) {
  //     syncGroups([createGroup()]);
  //     return;
  //   }

  //   const nextGroups = groups.map((group, index) =>
  //     index === 0 ? { ...group, rows: [...group.rows, createRow()] } : group,
  //   );
  //   syncGroups(nextGroups);
  // };

  const removeRow = (id: string) => {
    const nextGroups = groups.map((group) => {
      const nextRows = group.rows.filter((row) => row.id !== id);
      return {
        ...group,
        rows: nextRows.length > 0 ? nextRows : [createRow()],
      };
    });
    syncGroups(nextGroups);
  };

  const updateRow = (id: string, patch: Partial<AttributeRow>) => {
    const nextGroups = groups.map((group) => ({
      ...group,
      rows: group.rows.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      ),
    }));
    syncGroups(nextGroups);
  };

  const addGroup = () => {
    syncGroups([...groups, createGroup()]);
  };

  const removeGroup = (id: string) => {
    const nextGroups = groups.filter((group) => group.id !== id);
    syncGroups(nextGroups.length > 0 ? nextGroups : [createGroup()]);
  };

  const updateGroupAttribute = (groupId: string, attribute: string) => {
    syncGroups(
      groups.map((group) =>
        group.id === groupId ? { ...group, attribute } : group,
      ),
    );
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLTableRowElement>,
    id: string,
  ) => {
    setDraggedRowId(id);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLTableRowElement>,
    targetId: string,
  ) => {
    event.preventDefault();
    if (!draggedRowId || draggedRowId === targetId) return;

    const sourceGroupIndex = groups.findIndex((group) =>
      group.rows.some((row) => row.id === draggedRowId),
    );
    const targetGroupIndex = groups.findIndex((group) =>
      group.rows.some((row) => row.id === targetId),
    );
    if (sourceGroupIndex < 0 || targetGroupIndex < 0) return;

    const sourceGroup = groups[sourceGroupIndex];
    const targetGroup = groups[targetGroupIndex];
    if (sourceGroup.id !== targetGroup.id) return;

    const draggedIndex = sourceGroup.rows.findIndex(
      (row) => row.id === draggedRowId,
    );
    const targetIndex = targetGroup.rows.findIndex(
      (row) => row.id === targetId,
    );
    if (draggedIndex < 0 || targetIndex < 0) return;

    const nextRows = [...sourceGroup.rows];
    const [draggedRow] = nextRows.splice(draggedIndex, 1);
    nextRows.splice(targetIndex, 0, draggedRow);

    syncGroups(
      groups.map((group) =>
        group.id === sourceGroup.id ? { ...group, rows: nextRows } : group,
      ),
    );
  };

  const handleDragEnd = () => {
    setDraggedRowId(null);
  };

  // const activeLabel = useMemo(() => {
  //   const selected = ATTRIBUTE_OPTIONS.find(
  //     (item) => item.value === groups[0]?.attribute,
  //   );
  //   return selected?.label ?? 'Select an option';
  // }, [groups]);

  return (
    <div className='mt-6 space-y-6 rounded-lg bg-white p-6'>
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

      {!isCategoryCollapsed && (
        <div className='space-y-6'>
          <div className='mt-3 space-y-4'>
            {groups.map((group, groupIndex) => {
              const groupLabel =
                ATTRIBUTE_OPTIONS.find((item) => item.value === group.attribute)
                  ?.label ?? `Thuộc tính ${groupIndex + 1}`;

              const selectedAttributes = new Set(
                groups
                  .filter((currentGroup) => currentGroup.id !== group.id)
                  .map((currentGroup) => currentGroup.attribute)
                  .filter(Boolean),
              );
              const availableOptions = ATTRIBUTE_OPTIONS.filter(
                (option) =>
                  option.value === group.attribute ||
                  !selectedAttributes.has(option.value),
              );

              return (
                <div
                  key={group.id}
                  className='space-y-4 rounded-lg border border-gray-200 p-4'
                >
                  <div className='flex items-end gap-4'>
                    <div className='flex-1'>
                      <Label className='mb-2 text-gray-500'>{groupLabel}</Label>
                      <Select
                        value={group.attribute || undefined}
                        onValueChange={(nextAttribute) =>
                          updateGroupAttribute(group.id, nextAttribute)
                        }
                      >
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select an option' />
                        </SelectTrigger>
                        <SelectContent>
                          {availableOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <button
                      type='button'
                      className='rounded px-4 py-2 whitespace-nowrap transition hover:bg-red-50 hover:text-red-700'
                      onClick={() => removeGroup(group.id)}
                    >
                      Xóa
                    </button>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead />
                        <TableHead>Tên thuộc tính</TableHead>
                        <TableHead>
                          {group.attribute === 'color' ? 'Hình ảnh' : 'Mô tả'}
                        </TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group.rows.map((row) => (
                        <TableRow
                          key={row.id}
                          draggable
                          onDragStart={(event) =>
                            handleDragStart(event, row.id)
                          }
                          onDragOver={(event) => handleDragOver(event, row.id)}
                          onDragEnd={handleDragEnd}
                          className={`transition-opacity ${
                            draggedRowId === row.id ? 'opacity-50' : ''
                          }`}
                        >
                          <TableCell className='text-center'>
                            <GripHorizontal className='inline-block size-4 cursor-move' />
                          </TableCell>

                          <TableCell>
                            <Input
                              placeholder='Value'
                              value={row.key}
                              onChange={(event) =>
                                updateRow(row.id, { key: event.target.value })
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              placeholder='Mô tả hoặc URL hình ảnh'
                              value={row.value}
                              onChange={(event) =>
                                updateRow(row.id, { value: event.target.value })
                              }
                            />
                          </TableCell>

                          <TableCell className='text-center'>
                            <button
                              type='button'
                              onClick={() => removeRow(row.id)}
                              className='rounded p-2 text-red-500 hover:bg-red-50'
                            >
                              <Trash2 className='size-4' />
                            </button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      syncGroups(
                        groups.map((currentGroup) =>
                          currentGroup.id === group.id
                            ? {
                                ...currentGroup,
                                rows: [...currentGroup.rows, createRow()],
                              }
                            : currentGroup,
                        ),
                      )
                    }
                  >
                    <Plus className='mr-1 size-4' />
                    Thêm
                  </Button>
                </div>
              );
            })}

            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={addGroup}
            >
              <Plus className='mr-1 size-4' />
              Thêm thuộc tính khác
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
