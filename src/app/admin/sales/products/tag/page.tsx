'use client';

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
  Search,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
  listTags,
  createTag,
  updateTag,
  deleteTag,
} from '@/features/product/services/tag.service';
import type { Tag } from '@/features/product/types/product.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

interface TagFormState {
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
}

const DEFAULT_TAG_COLOR = '#ff786c';

const EMPTY_FORM: TagFormState = {
  name: '',
  description: '',
  icon: '',
  color: '',
  isActive: true,
};

const TagManagementPage = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [form, setForm] = useState<TagFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Tag | null>(null);
  const [deleting, setDeleting] = useState(false);
  const colorPickerValue = /^#([0-9a-f]{6})$/i.test(form.color.trim())
    ? form.color.trim()
    : DEFAULT_TAG_COLOR;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listTags({
        page,
        limit: 20,
        search: searchQuery.trim() || undefined,
      });
      setTags(res.tags ?? []);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load tags');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditingTag(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (tag: Tag) => {
    setEditingTag(tag);
    setForm({
      name: tag.name,
      description: tag.description ?? '',
      icon: tag.icon ?? '',
      color: tag.color ?? '',
      isActive: tag.isActive ?? true,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('Tag name is required');
      return;
    }
    setSaving(true);
    try {
      if (editingTag) {
        await updateTag(editingTag.tagId, {
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          icon: form.icon.trim() || undefined,
          color: form.color.trim() || undefined,
          isActive: form.isActive,
        });
        toast.success('Tag updated');
      } else {
        await createTag({
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          icon: form.icon.trim() || undefined,
          color: form.color.trim() || undefined,
        });
        toast.success('Tag created');
      }
      setDialogOpen(false);
      setPage(1);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save tag');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTag(deleteTarget.tagId);
      toast.success('Tag deleted');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete tag');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className='container mx-auto px-4 py-6'>
      <div className='rounded-lg bg-white p-6 shadow-md'>
        {/* Header */}
        <div className='mb-4 flex flex-row items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold'>Quản lí Tags</h1>
            <p className='text-sm text-gray-600'>
              Tạo và quản lý các tag sản phẩm để tổ chức cửa hàng của bạn.
            </p>
          </div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/'
                  className='text-gray-500 hover:text-[#ff786cff]'
                >
                  Home
                </BreadcrumbLink>
                &gt;
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/admin'
                  className='text-gray-500 hover:text-[#ff786cff]'
                >
                  Admin
                </BreadcrumbLink>
                &gt;
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/admin/sales/products'
                  className='text-gray-500 hover:text-[#ff786cff]'
                >
                  Sản phẩm
                </BreadcrumbLink>
                &gt;
              </BreadcrumbItem>
              <BreadcrumbItem className='text-primary font-semibold'>
                Tags
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Toolbar */}
        <div className='mb-4 flex items-center gap-3'>
          <div className='relative flex-1'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              placeholder='Search tags...'
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className='pl-10'
            />
          </div>
          <Button
            className='bg-[#ff786cff] text-white hover:bg-orange-600'
            onClick={openCreate}
          >
            <Plus className='mr-1 h-4 w-4' />
            Thêm Tag
          </Button>
        </div>

        {/* Table */}
        {loading ? (
          <div className='py-10 text-center text-gray-500'>Đang tải...</div>
        ) : tags.length === 0 ? (
          <div className='py-10 text-center text-gray-400'>Không tìm thấy tag nào.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead>Màu sắc</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tags.map((tag) => (
                <TableRow key={tag.tagId}>
                  <TableCell className='font-medium'>{tag.name}</TableCell>
                  <TableCell className='font-mono text-xs text-gray-500'>
                    {tag.slug}
                  </TableCell>
                  <TableCell className='max-w-xs truncate text-sm text-gray-600'>
                    {tag.description ?? '—'}
                  </TableCell>
                  <TableCell>
                    {tag.color ? (
                      <span className='flex items-center gap-2'>
                        <span
                          className='inline-block h-4 w-4 rounded-full border border-gray-200'
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className='font-mono text-xs'>{tag.color}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        tag.isActive !== false
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {tag.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant='ghost'
                          size='icon'
                          aria-label={`Actions for ${tag.name}`}
                        >
                          <MoreVertical className='h-4 w-4 text-gray-600' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>
                        <DropdownMenuItem onSelect={() => openEdit(tag)}>
                          Sửa tag
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className='text-red-500'
                          onSelect={() => setDeleteTarget(tag)}
                        >
                          Xóa tag
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className='mt-4 flex items-center justify-between text-sm text-gray-600'>
            <span>
              Page {pagination.currentPage} of {pagination.totalPages} (
              {pagination.totalItems} total)
            </span>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronLeft className='h-4 w-4' />
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
              >
                <ChevronRight className='h-4 w-4' />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>{editingTag ? 'Chỉnh sửa Tag' : 'Tạo Tag'}</DialogTitle>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <div className='space-y-1'>
              <Label>Tên *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder='Tag name'
              />
            </div>
            <div className='space-y-1'>
              <Label>Mô tả</Label>
              <Input
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder='Optional description'
              />
            </div>
            <div className='space-y-1'>
              <Label>Icon</Label>
              <Input
                value={form.icon}
                onChange={(e) =>
                  setForm((f) => ({ ...f, icon: e.target.value }))
                }
                placeholder='Icon URL or emoji'
              />
            </div>
            <div className='space-y-1'>
              <Label>Màu sắc</Label>
              <div className='flex items-center gap-2'>
                <Input
                  value={form.color}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, color: e.target.value }))
                  }
                  placeholder='#hex or color name'
                  className='flex-1'
                />
                <label
                  className='relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-105'
                  title='Open color palette'
                >
                  <span
                    className='absolute inset-0'
                    style={{
                      backgroundColor: form.color.trim() || DEFAULT_TAG_COLOR,
                    }}
                  />
                  <input
                    type='color'
                    value={colorPickerValue}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, color: e.target.value }))
                    }
                    aria-label='Choose tag color'
                    className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
                  />
                </label>
              </div>
            </div>
            {editingTag && (
              <button
                type='button'
                aria-pressed={form.isActive}
                className='flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-left transition-colors hover:bg-gray-100'
                onClick={() =>
                  setForm((f) => ({ ...f, isActive: !f.isActive }))
                }
              >
                <Label className='cursor-pointer text-sm font-medium text-gray-700'>
                  Kích hoạt
                </Label>
                <span
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    form.isActive ? 'bg-[#ff786cff]' : 'bg-gray-300'
                  }`}
                  aria-hidden='true'
                >
                  <span
                    className={`absolute top-1/2 left-1 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform ${
                      form.isActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            )}
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              className='bg-[#ff786cff] text-white hover:bg-orange-600'
              onClick={handleSave}
              disabled={saving}
            >
              {saving
                ? 'Đang lưu...'
                : editingTag
                  ? 'Lưu thay đổi'
                  : 'Tạo Tag'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa Tag</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa{' '}
              <strong>{deleteTarget?.name}</strong>? Hành động này không thể được
              hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className='bg-red-500 text-white hover:bg-red-600'
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TagManagementPage;
