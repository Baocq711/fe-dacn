'use client';

import { Fragment, useState, useEffect } from 'react';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MoreVertical, Plus, X, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Product, Variant } from '@/features/product/types/product.types';
import {
  createVariantAction,
  updateVariantAction,
  deleteVariantAction,
} from '@/features/product/actions/variant.action';
import {
  type AttributeGroup,
  deriveAttributeGroups,
} from '@/features/product/lib/attribute-groups';
import VariantMediaUploader from './variant-media-uploader';

// ─── Zod schemas ──────────────────────────────────────────────────────────────

const createVariantSchema = z.object({
  sku: z.string().optional(),
  name: z.string().optional(),
  price: z.coerce.number({ error: 'Giá không hợp lệ' }).min(0, 'Giá phải >= 0'),
  stock: z.coerce.number().min(0).optional(),
});

const editVariantSchema = z.object({
  sku: z.string().optional(),
  name: z.string().optional(),
  price: z.coerce.number({ error: 'Giá không hợp lệ' }).min(0, 'Giá phải >= 0'),
  stock: z.coerce.number().min(0).optional(),
  status: z.enum(['active', 'inactive']),
});

type CreateVariantValues = z.infer<typeof createVariantSchema>;
type EditVariantValues = z.infer<typeof editVariantSchema>;

// ─── Types ────────────────────────────────────────────────────────────────────

interface VariantsManagementProps {
  product: Product | null;
  variants: Variant[];
  onVariantsChanged?: (variants: Variant[]) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const VariantsManagement = ({
  product,
  variants,
  onVariantsChanged,
}: VariantsManagementProps) => {
  // Local variants mirror for optimistic updates
  const [localVariants, setLocalVariants] = useState<Variant[]>(variants);
  useEffect(() => {
    setLocalVariants(variants);
  }, [variants]);

  // Attribute groups seeded from product attributes and existing variants.
  const [attributeGroups, setAttributeGroups] = useState<AttributeGroup[]>(() =>
    deriveAttributeGroups(product, variants),
  );

  useEffect(() => {
    setAttributeGroups(deriveAttributeGroups(product, variants));
  }, [product, variants]);

  // Attribute-editing UI state
  const [editingAttr, setEditingAttr] = useState<string | null>(null);
  const [newValueInputs, setNewValueInputs] = useState<Record<string, string>>(
    {},
  );
  const [showNewGroupInput, setShowNewGroupInput] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // Variant create form
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [createAttributes, setCreateAttributes] = useState<
    Record<string, string>
  >({});
  const [createImages, setCreateImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    formState: { errors: createErrors },
  } = useForm<CreateVariantValues>({
    resolver: zodResolver(createVariantSchema) as Resolver<CreateVariantValues>,
    defaultValues: { sku: '', name: '', price: 0, stock: 0 },
  });

  // Variant edit form
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editAttributes, setEditAttributes] = useState<Record<string, string>>(
    {},
  );
  const [editImages, setEditImages] = useState<string[]>([]);

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    control: controlEdit,
    formState: { errors: editErrors },
  } = useForm<EditVariantValues>({
    resolver: zodResolver(editVariantSchema) as Resolver<EditVariantValues>,
    defaultValues: { sku: '', name: '', price: 0, stock: 0, status: 'active' },
  });

  // ── Derived name ──────────────────────────────────────────────────────────

  const buildName = (attrs: Record<string, string>) => {
    const parts = Object.values(attrs).filter(Boolean);
    const base = product?.name ?? '';
    return parts.length > 0 ? `${base} ${parts.join(' / ')}`.trim() : base;
  };

  // ── Attribute group handlers ───────────────────────────────────────────────

  const handleAddGroup = () => {
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    if (
      attributeGroups.some(
        (g) => g.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      toast.error('Thuộc tính này đã tồn tại');
      return;
    }
    setAttributeGroups((prev) => [...prev, { name: trimmed, values: [] }]);
    setNewGroupName('');
    setShowNewGroupInput(false);
  };

  const handleDeleteGroup = (groupName: string) => {
    setAttributeGroups((prev) => prev.filter((g) => g.name !== groupName));
    setCreateAttributes((prev) => {
      const copy = { ...prev };
      delete copy[groupName];
      return copy;
    });
    setEditAttributes((prev) => {
      const copy = { ...prev };
      delete copy[groupName];
      return copy;
    });
  };

  const handleConfirmAddValue = (groupName: string) => {
    const value = (newValueInputs[groupName] || '').trim();
    if (!value) return;
    setAttributeGroups((prev) =>
      prev.map((g) =>
        g.name === groupName ? { ...g, values: [...g.values, value] } : g,
      ),
    );
    setEditingAttr(null);
    setNewValueInputs((prev) => {
      const copy = { ...prev };
      delete copy[groupName];
      return copy;
    });
  };

  const handleCancelAddValue = (groupName: string) => {
    setEditingAttr(null);
    setNewValueInputs((prev) => {
      const copy = { ...prev };
      delete copy[groupName];
      return copy;
    });
  };

  const handleRemoveValue = (groupName: string, value: string) => {
    setAttributeGroups((prev) =>
      prev.map((g) =>
        g.name === groupName
          ? { ...g, values: g.values.filter((v) => v !== value) }
          : g,
      ),
    );
  };

  // ── Create variant ─────────────────────────────────────────────────────────

  const handleCreate = async (values: CreateVariantValues) => {
    if (!product) {
      toast.error('Chưa tải được thông tin sản phẩm');
      return;
    }
    const name = values.name?.trim() || buildName(createAttributes);
    const sku = values.sku?.trim() || `SKU-${new Date()}`;
    setSaving(true);
    try {
      const result = await createVariantAction(product.productId, {
        sku,
        name,
        price: values.price,
        stock: values.stock ?? 0,
        images: createImages.length > 0 ? createImages : undefined,
        attributes:
          Object.keys(createAttributes).length > 0
            ? createAttributes
            : undefined,
      });
      if (result.ok && result.data) {
        const newVariant: Variant = {
          variantId: result.data.variantId,
          sku,
          name,
          price: values.price,
          stock: values.stock ?? 0,
          images: [...createImages],
          attributes: { ...createAttributes },
          isActive: true,
        };
        const updated = [...localVariants, newVariant];
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
        resetCreate();
        setCreateAttributes({});
        setCreateImages([]);
        setShowVariantForm(false);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  // ── Edit variant ───────────────────────────────────────────────────────────

  const startEdit = (v: Variant) => {
    setEditingRowId(v.variantId);
    setEditAttributes(v.attributes ?? {});
    setEditImages(v.images ?? []);
    resetEdit({
      sku: v.sku ?? '',
      name: v.name,
      price: v.price,
      stock: v.stock ?? 0,
      status: v.isActive === false ? 'inactive' : 'active',
    });
  };

  const cancelEdit = () => {
    setEditingRowId(null);
    setEditAttributes({});
    setEditImages([]);
  };

  const handleUpdate = async (variantId: string, values: EditVariantValues) => {
    const existing = localVariants.find((x) => x.variantId === variantId);
    if (!existing) return;
    const name = values.name?.trim() || buildName(editAttributes);
    const sku = values.sku?.trim() || existing.sku || `SKU-${new Date()}`;
    setSaving(true);
    try {
      const result = await updateVariantAction(variantId, {
        sku,
        name,
        price: values.price,
        stock: values.stock ?? existing.stock ?? 0,
        images: editImages,
        attributes: editAttributes,
        isActive: values.status === 'active',
      });
      if (result.ok) {
        const updated = localVariants.map((item) =>
          item.variantId === variantId
            ? {
                ...item,
                sku,
                name,
                price: values.price,
                stock: values.stock ?? item.stock ?? 0,
                images: [...editImages],
                attributes: { ...editAttributes },
                isActive: values.status === 'active',
              }
            : item,
        );
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
        setEditingRowId(null);
        setEditAttributes({});
        setEditImages([]);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  // ── Delete variant ─────────────────────────────────────────────────────────

  const handleDelete = async (variantId: string) => {
    setSaving(true);
    try {
      const result = await deleteVariantAction(variantId);
      if (result.ok) {
        const updated = localVariants.filter((v) => v.variantId !== variantId);
        setLocalVariants(updated);
        onVariantsChanged?.(updated);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* ===== Attributes Panel (session-only, not persisted to backend) ===== */}
      <div>
        <div className='mb-2 flex items-center justify-between border-b pb-2'>
          <h2 className='text-xl font-semibold'>Thuộc tính</h2>
          {!showNewGroupInput && (
            <button
              onClick={() => setShowNewGroupInput(true)}
              className='flex items-center rounded px-3 py-1 text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline'
            >
              <Plus
                className='mr-1 inline-block'
                size={16}
              />
              Thêm thuộc tính
            </button>
          )}
        </div>

        {showNewGroupInput && (
          <div className='mb-3 flex items-center gap-2'>
            <Input
              autoFocus
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddGroup();
                }
                if (e.key === 'Escape') {
                  setShowNewGroupInput(false);
                  setNewGroupName('');
                }
              }}
              placeholder='Tên thuộc tính (vd: color, size...)'
              className='w-64 px-2 py-1'
            />
            <button
              onClick={handleAddGroup}
              className='rounded px-3 py-1 text-[#ff786cff] hover:text-[#ff786cff]/80 hover:underline'
            >
              <Plus
                className='mr-1 inline-block'
                size={16}
              />
              Thêm
            </button>
            <button
              onClick={() => {
                setShowNewGroupInput(false);
                setNewGroupName('');
              }}
              className='px-3 py-1 hover:text-gray-500 hover:underline'
            >
              <X
                className='inline-block'
                size={16}
              />{' '}
              Hủy
            </button>
          </div>
        )}

        {attributeGroups.map((attr) => (
          <div
            key={attr.name}
            className='mb-4'
          >
            <div className='mb-1 flex items-center gap-2'>
              <h3 className='text-lg font-medium capitalize'>{attr.name}</h3>
              <button
                onClick={() => handleDeleteGroup(attr.name)}
                className='text-gray-400 hover:text-red-500'
                title={`Xóa nhóm ${attr.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className='flex flex-wrap gap-2'>
              {attr.values.map((val) => (
                <span
                  key={val}
                  className='flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1 text-sm'
                >
                  {val}
                  <button
                    onClick={() => handleRemoveValue(attr.name, val)}
                    className='ml-1 text-gray-500 hover:text-red-500'
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              {editingAttr === attr.name ? (
                <div className='mt-1 flex items-center gap-2'>
                  <Input
                    autoFocus
                    value={newValueInputs[attr.name] || ''}
                    onChange={(e) =>
                      setNewValueInputs((prev) => ({
                        ...prev,
                        [attr.name]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleConfirmAddValue(attr.name);
                      }
                      if (e.key === 'Escape') handleCancelAddValue(attr.name);
                    }}
                    placeholder={`Thêm ${attr.name}`}
                    className='w-36 px-2 py-1'
                  />
                  <button
                    onClick={() => handleConfirmAddValue(attr.name)}
                    className='rounded px-3 py-1 text-[#ff786cff] hover:text-[#ff786cff]/80 hover:underline'
                  >
                    <Plus
                      className='mr-1 inline-block'
                      size={16}
                    />
                    Thêm
                  </button>
                  <button
                    onClick={() => handleCancelAddValue(attr.name)}
                    className='px-3 py-1 hover:text-gray-500 hover:underline'
                  >
                    <X
                      className='inline-block'
                      size={16}
                    />{' '}
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setEditingAttr(attr.name);
                    setNewValueInputs((prev) => ({
                      ...prev,
                      [attr.name]: '',
                    }));
                  }}
                  className='mt-1 rounded px-3 py-1 text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline'
                >
                  <Plus
                    className='mr-1 inline-block'
                    size={16}
                  />
                  Thêm {attr.name}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ===== Variants Table ===== */}
      <div className='mt-8'>
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-xl font-semibold'>Biến thể</h2>
          <button
            onClick={() => setShowVariantForm(true)}
            disabled={saving || showVariantForm}
            className='rounded bg-[#ff786cff] px-3 py-1 text-white transition-colors hover:bg-[#ff786cff]/90 disabled:opacity-50'
          >
            <Plus
              className='mr-1 inline-block'
              size={16}
            />
            Thêm biến thể
          </button>
        </div>

        <Table className='w-full'>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>Tùy chọn</TableHead>
              <TableHead>Giá</TableHead>
              <TableHead>Tồn kho</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* ── Create row ─────────────────────────────────────────────── */}
            {showVariantForm && (
              <TableRow className='bg-gray-50'>
                <TableCell>
                  <Input
                    {...registerCreate('sku')}
                    placeholder='SKU-auto'
                    className='w-32'
                  />
                </TableCell>
                <TableCell>
                  <Input
                    {...registerCreate('name')}
                    placeholder={buildName(createAttributes) || 'Tên biến thể'}
                    className='w-44'
                  />
                  {createErrors.name && (
                    <p className='mt-1 text-xs text-red-500'>
                      {createErrors.name.message}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex flex-wrap gap-2'>
                    {attributeGroups.map((g) => (
                      <Select
                        key={g.name}
                        value={createAttributes[g.name] || undefined}
                        onValueChange={(val) =>
                          setCreateAttributes((prev) => ({
                            ...prev,
                            [g.name]: val,
                          }))
                        }
                      >
                        <SelectTrigger className='w-28'>
                          <SelectValue placeholder={`Chọn ${g.name}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {g.values.map((v) => (
                            <SelectItem
                              key={v}
                              value={v}
                            >
                              {v}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ))}
                    {attributeGroups.length === 0 && (
                      <span className='text-xs text-gray-400'>
                        Chưa có thuộc tính
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Input
                    {...registerCreate('price')}
                    type='number'
                    min={0}
                    placeholder='Giá'
                    className='w-32'
                  />
                  {createErrors.price && (
                    <p className='mt-1 text-xs text-red-500'>
                      {createErrors.price.message}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <Input
                    {...registerCreate('stock')}
                    type='number'
                    min={0}
                    placeholder='Tồn kho'
                    className='w-24'
                  />
                </TableCell>
                <TableCell>
                  <span className='text-xs text-gray-400'>
                    Hoạt động (mặc định)
                  </span>
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <button
                      onClick={handleSubmitCreate(handleCreate)}
                      disabled={saving}
                      className='px-3 py-1 text-[#ff786cff] transition-colors hover:text-[#ff786cff]/80 hover:underline disabled:opacity-50'
                    >
                      {saving ? 'Đang lưu...' : 'Thêm'}
                    </button>
                    <button
                      onClick={() => {
                        setShowVariantForm(false);
                        resetCreate();
                        setCreateAttributes({});
                        setCreateImages([]);
                      }}
                      className='px-3 py-1 text-gray-600 transition-colors hover:text-gray-800 hover:underline'
                    >
                      Hủy
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {showVariantForm && (
              <TableRow className='bg-gray-50'>
                <TableCell
                  colSpan={7}
                  className='pt-0 pb-4'
                >
                  <VariantMediaUploader
                    value={createImages}
                    onChange={setCreateImages}
                  />
                </TableCell>
              </TableRow>
            )}

            {/* ── Empty state ────────────────────────────────────────────── */}
            {localVariants.length === 0 && !showVariantForm && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='py-6 text-center text-gray-500'
                >
                  Chưa có biến thể nào.
                </TableCell>
              </TableRow>
            )}

            {/* ── Variant rows ───────────────────────────────────────────── */}
            {localVariants.map((v) =>
              editingRowId === v.variantId ? (
                /* Edit row */
                <Fragment key={v.variantId}>
                <TableRow
                  className='bg-white'
                >
                  <TableCell>
                    <Input
                      {...registerEdit('sku')}
                      className='w-32'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      {...registerEdit('name')}
                      placeholder={buildName(editAttributes)}
                      className='w-44'
                    />
                    {editErrors.name && (
                      <p className='mt-1 text-xs text-red-500'>
                        {editErrors.name.message}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className='flex flex-wrap gap-2'>
                      {attributeGroups.map((g) => (
                        <Select
                          key={g.name}
                          value={editAttributes[g.name] || undefined}
                          onValueChange={(val) =>
                            setEditAttributes((prev) => ({
                              ...prev,
                              [g.name]: val,
                            }))
                          }
                        >
                          <SelectTrigger className='w-28'>
                            <SelectValue placeholder={`Chọn ${g.name}`} />
                          </SelectTrigger>
                          <SelectContent>
                            {g.values.map((val) => (
                              <SelectItem
                                key={val}
                                value={val}
                              >
                                {val}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Input
                      {...registerEdit('price')}
                      type='number'
                      min={0}
                      className='w-32'
                    />
                    {editErrors.price && (
                      <p className='mt-1 text-xs text-red-500'>
                        {editErrors.price.message}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Input
                      {...registerEdit('stock')}
                      type='number'
                      min={0}
                      className='w-24'
                    />
                  </TableCell>
                  <TableCell>
                    <Controller
                      control={controlEdit}
                      name='status'
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className='w-32'>
                            <SelectValue placeholder='Trạng thái' />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='active'>Hoạt động</SelectItem>
                            <SelectItem value='inactive'>Ẩn</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {editErrors.status && (
                      <p className='mt-1 text-xs text-red-500'>
                        {editErrors.status.message}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className='flex gap-2'>
                      <button
                        onClick={handleSubmitEdit((vals) =>
                          handleUpdate(v.variantId, vals),
                        )}
                        disabled={saving}
                        className='px-3 py-1 text-[#ff786cff] hover:underline disabled:opacity-50'
                      >
                        {saving ? 'Đang lưu...' : 'Lưu'}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className='px-3 py-1 text-gray-600 hover:underline'
                      >
                        Hủy
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow className='bg-white'>
                  <TableCell
                    colSpan={7}
                    className='pt-0 pb-4'
                  >
                    <VariantMediaUploader
                      value={editImages}
                      onChange={setEditImages}
                    />
                  </TableCell>
                </TableRow>
                </Fragment>
              ) : (
                /* Read row */
                <TableRow key={v.variantId}>
                  <TableCell className='font-mono text-sm'>
                    {v.sku ?? '-'}
                  </TableCell>
                  <TableCell>
                    <div className='flex items-center gap-2'>
                      {v.images && v.images.length > 0 ? (
                        <div className='relative size-10 shrink-0 overflow-hidden rounded border border-gray-200'>
                          <Image
                            src={v.images[0]}
                            alt={v.name}
                            fill
                            className='object-cover'
                            unoptimized
                          />
                          {v.images.length > 1 && (
                            <span className='absolute right-0 bottom-0 rounded-tl bg-black/60 px-1 text-[10px] text-white'>
                              +{v.images.length - 1}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className='size-10 shrink-0 rounded border border-dashed border-gray-300 bg-gray-50' />
                      )}
                      <span>{v.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {v.attributes
                      ? Object.entries(v.attributes)
                          .map(([k, val]) => `${k}: ${val}`)
                          .join(' / ')
                      : '-'}
                  </TableCell>
                  <TableCell>{v.price.toLocaleString('vi-VN')}đ</TableCell>
                  <TableCell>{v.stock ?? 0}</TableCell>
                  <TableCell>
                    <Badge
                      variant={v.isActive === false ? 'destructive' : 'default'}
                    >
                      {v.isActive === false ? 'Ẩn' : 'Hoạt động'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant='ghost'
                          size='icon'
                          aria-label='Actions'
                        >
                          <MoreVertical className='h-4 w-4 text-gray-600' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => startEdit(v)}>
                          Sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={saving}
                          onClick={() => handleDelete(v.variantId)}
                          className='text-red-500 focus:text-red-500'
                        >
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ),
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default VariantsManagement;
