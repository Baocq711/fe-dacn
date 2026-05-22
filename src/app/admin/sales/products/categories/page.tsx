'use client';

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ArrowUpDown,
  Asterisk,
  CircleHelp,
  X,
  MoreVertical,
  Eye,
  FilterIcon,
  Search,
  Plus,
  Edit2Icon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/features/product/services/category.service';
import type { Category } from '@/features/product/types/product.types';
import { toast } from 'sonner';

const CategoriesManagementPage = () => {
  const TOP_LEVEL_CATEGORY_VALUE = '__top-level__';

  const columns = [
    { key: 'categoryId', label: 'ID' },
    { key: 'name', label: 'Tên' },
    { key: 'parentId', label: 'Danh mục cha' },
    { key: 'slug', label: 'Slug' },
    { key: 'isActive', label: 'Trạng thái' },
  ];

  const [filters, setFilters] = useState({
    query: '',
    status: null as string | null,
  });
  const [sortBy, setSortBy] = useState('name_asc');

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadCategories = async () => {
    setLoadingData(true);
    try {
      const res = await fetchCategories({ limit: 200 });
      setCategories(res.categories);
    } catch {
      toast.error('Không thể tải danh mục');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter((category) => {
    const matchesQuery = category.name
      .toLowerCase()
      .includes(filters.query.toLowerCase());
    const matchesStatus =
      filters.status === 'active'
        ? category.isActive === true
        : filters.status === 'inactive'
          ? category.isActive === false
          : true;
    return matchesQuery && matchesStatus;
  });

  const sortedCategories = [...filteredCategories].sort((a, b) => {
    const [key, dir] = sortBy.split('_');
    const av = (a as any)[key];
    const bv = (b as any)[key];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'string' && typeof bv === 'string') {
      return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    return 0;
  });

  const findParentCategory = (parentId?: string | null) => {
    if (!parentId) return null;
    return categories.find((c) => c.categoryId === parentId)?.name ?? parentId;
  };

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [showCategoryInfoInForm, setShowCategoryInfoInForm] = useState(false);
  const [showCategoryDetailDialog, setShowCategoryDetailDialog] =
    useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [deleteAction, setDeleteAction] = useState<
    'reassign' | 'delete' | null
  >('reassign');
  const [reassignTo, setReassignTo] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const toSlug = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const generatedSlug = useMemo(() => {
    return toSlug(name);
  }, [name]);

  const selectedCategoryObj =
    selectedCategory != null
      ? (categories.find((c) => c.categoryId === selectedCategory) ?? null)
      : null;

  const handleSaveCategory = async () => {
    if (!name.trim()) {
      toast.error('Tên danh mục không được để trống');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        slug: autoGenerate ? generatedSlug : slug,
        parentId: parentId || null,
        isActive: isActive,
      };
      if (selectedCategory) {
        await updateCategory(selectedCategory, payload);
        toast.success('Cập nhật danh mục thành công');
      } else {
        await createCategory(payload);
        toast.success('Danh mục được tạo thành công');
      }
      setIsAddEditDialogOpen(false);
      setName('');
      setSlug('');
      setParentId('');
      setIsActive(true);
      setAutoGenerate(true);
      setSelectedCategory(null);
      await loadCategories();
    } catch {
      toast.error(
        selectedCategory
          ? 'Cập nhật danh mục thất bại'
          : 'Tạo danh mục thất bại',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteCategory(categoryId);
      toast.success('Danh mục đã được xóa thành công');
      setShowDeleteConfirmation(false);
      setSelectedCategory(null);
      await loadCategories();
    } catch {
      toast.error('Xóa danh mục thất bại');
    }
  };

  return (
    <div className='mt-6 flex flex-col gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='w-full'>
        <div className='flex w-full flex-col-reverse gap-4 pr-4 md:flex-row md:items-center md:justify-between'>
          <div className='whitespace-nowrap'>
            <h1 className='p-4 text-2xl font-bold'>Quản Lí Danh Mục</h1>
            <p className='ml-4 text-sm text-gray-600'>
              Đây là nơi bạn có thể quản lí các danh mục sản phẩm.
            </p>
          </div>

          <Breadcrumb className='mx-4 mt-3 md:mx-0'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/products'>
                  Sản phẩm &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Quản lí danh mục
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className='mt-4 w-full p-4'>
          <div className='flex items-center justify-start'>
            <div className='relative w-full max-w-md'>
              <Search className='absolute top-3 left-3 h-4 w-4 text-gray-400' />
              <Input
                type='text'
                placeholder='Search categories...'
                value={filters.query}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, query: e.target.value }))
                }
                className='w-full px-3 py-2 pl-10'
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Filter categories'
                  className='ml-2 rounded-md px-2 py-2'
                >
                  <FilterIcon className='h-4 w-4 text-gray-600' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='w-48'
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'active' }))
                  }
                  className='cursor-pointer'
                >
                  Đang hoạt động
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'inactive' }))
                  }
                  className='cursor-pointer'
                >
                  Không hoạt động
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setFilters((f) => ({ ...f, status: null }))}
                  className='cursor-pointer'
                >
                  Xóa bộ lọc
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className='ml-auto'>
              <Button
                variant='outline'
                className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
                onClick={() => {
                  setSelectedCategory(null);
                  setName('');
                  setSlug('');
                  setParentId('');
                  setAutoGenerate(true);
                  setIsAddEditDialogOpen(true);
                }}
              >
                <Plus className='mr-1 h-4 w-4' />
                Thêm Danh Mục
              </Button>
              <Dialog
                open={isAddEditDialogOpen}
                onOpenChange={(open: any) => {
                  setIsAddEditDialogOpen(open);
                  if (!open) {
                    setShowCategoryInfoInForm(false);
                  }
                }}
              >
                <DialogContent className='max-h-[90vh] w-[50vw] max-w-[900px]'>
                  <DialogHeader>
                    <DialogTitle>
                      {selectedCategory
                        ? 'Cập nhật Danh Mục'
                        : 'Thêm Danh Mục Mới'}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedCategory
                        ? 'Cập nhật thông tin của danh mục.'
                        : 'Điền vào thông tin để tạo danh mục mới.'}
                    </DialogDescription>
                  </DialogHeader>
                  <div>
                    <div className='mb-4'>
                      <div className='mb-1 flex items-center gap-1'>
                        <Label className='mb-1 text-sm font-medium text-gray-700'>
                          <span className='mr-1 inline-block gap-2 text-red-600'>
                            <Asterisk className='h-2 w-2' />
                          </span>
                          Tên Danh Mục
                        </Label>
                      </div>
                      <Input
                        type='text'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className='w-full px-3 py-2 focus-visible:ring-[#ff786cff]'
                      />
                    </div>
                    <div className='mb-4'>
                      <div className='mb-2 flex items-center gap-1'>
                        <Label className='mb-1 text-sm font-medium text-gray-700'>
                          Slug
                        </Label>
                        <div className='ml-auto flex items-center gap-2'>
                          <p className='text-sm text-gray-600'>Auto generate</p>
                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation();
                              setAutoGenerate((prev) => {
                                const next = !prev;
                                if (!next) setSlug(generatedSlug);
                                return next;
                              });
                            }}
                            className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${autoGenerate ? 'bg-primary' : 'bg-gray-300'}`}
                          >
                            <div
                              className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${autoGenerate ? 'translate-x-6' : 'translate-x-0'}`}
                            />
                          </button>
                        </div>
                      </div>
                      <Input
                        type='text'
                        value={autoGenerate ? generatedSlug : slug}
                        onChange={(e) => setSlug(e.target.value)}
                        disabled={autoGenerate}
                        className='w-full px-3 py-2 focus-visible:ring-[#ff786cff]'
                      />
                    </div>
                    <div className='mb-4'>
                      <div className='mb-1 flex items-center gap-1'>
                        <Label className='mb-1 text-sm font-medium text-gray-700'>
                          Danh Mục Cha
                        </Label>
                        <button
                          type='button'
                          onClick={() =>
                            setShowCategoryInfoInForm((prev) => !prev)
                          }
                        >
                          <CircleHelp className='h-4 w-4 text-gray-600' />
                        </button>
                      </div>
                      <Select
                        value={parentId || TOP_LEVEL_CATEGORY_VALUE}
                        onValueChange={(value) =>
                          setParentId(
                            value === TOP_LEVEL_CATEGORY_VALUE ? '' : value,
                          )
                        }
                      >
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='None (top-level)' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={TOP_LEVEL_CATEGORY_VALUE}>
                            None (top-level)
                          </SelectItem>
                          {categories
                            .filter((c) => c.categoryId !== selectedCategory)
                            .map((category) => (
                              <SelectItem
                                key={category.categoryId}
                                value={category.categoryId}
                              >
                                {category.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {showCategoryInfoInForm && (
                        <div className='mt-2 rounded-md bg-[#ff786cff]/20 px-3 py-2 text-xs text-orange-700'>
                          Danh mục có cấu trúc phân cấp. Việc chọn{' '}
                          <span className='font-semibold'>
                            một danh mục cha{' '}
                          </span>
                          sẽ làm cho danh mục hiện tại trở thành một danh mục
                          con của nó. Chọn{' '}
                          <span className='font-semibold'>{'None'} </span>
                          sẽ làm cho đây trở thành một danh mục cha.
                        </div>
                      )}
                    </div>
                    <div className='mb-4'>
                      <Label className='mb-2 text-sm font-medium text-gray-700'>
                        Trạng thái
                      </Label>
                      <Button
                        type='button'
                        aria-pressed={isActive}
                        className='flex w-full items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-left transition-colors hover:bg-gray-100'
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsActive(!isActive);
                        }}
                      >
                        <span className='text-sm font-medium text-gray-700'>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                            isActive ? 'bg-[#ff786cff]' : 'bg-gray-300'
                          }`}
                          aria-hidden='true'
                        >
                          <span
                            className={`absolute top-1/2 left-1 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform ${
                              isActive ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </Button>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant='outline'
                      onClick={() => setIsAddEditDialogOpen(false)}
                    >
                      Hủy
                    </Button>
                    <Button
                      onClick={handleSaveCategory}
                      disabled={submitting}
                      className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80'
                    >
                      {submitting
                        ? 'Đang lưu...'
                        : selectedCategory
                          ? 'Cập nhật'
                          : 'Tạo mới'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className='w-full px-4'>
        {loadingData ? (
          <p className='py-8 text-center text-gray-500'>Đang tải danh mục...</p>
        ) : (
          <Table className='w-full'>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox />
                </TableHead>
                {columns.map((col) => (
                  <TableHead
                    key={col.key}
                    className='cursor-pointer text-wrap'
                    onClick={() =>
                      setSortBy((prev) =>
                        prev === `${col.key}_asc`
                          ? `${col.key}_desc`
                          : `${col.key}_asc`,
                      )
                    }
                  >
                    <div className='flex items-center gap-1'>
                      {col.label}
                      <ArrowUpDown className='h-[10px] w-[10px]' />
                    </div>
                  </TableHead>
                ))}
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedCategories.map((category) => (
                <TableRow
                  key={category.categoryId}
                  className='hover:bg-gray-50'
                >
                  <TableCell>
                    <Checkbox />
                  </TableCell>
                  <TableCell className='font-mono text-xs'>
                    {category.categoryId}
                  </TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>
                    {findParentCategory(category.parentId) ?? '—'}
                  </TableCell>
                  <TableCell>{category.slug}</TableCell>
                  <TableCell>
                    {category.isActive !== false ? (
                      <span className='rounded-full border border-green-500 px-2 py-1 text-xs text-green-500'>
                        Active
                      </span>
                    ) : (
                      <span className='rounded-full border border-red-500 px-2 py-1 text-xs text-red-500'>
                        Inactive
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant='ghost'
                          size='icon'
                          aria-label='Category actions'
                        >
                          <MoreVertical className='h-4 w-4 text-gray-600' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align='end'
                        className='w-40'
                      >
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(category.categoryId);
                            setShowCategoryDetailDialog(true);
                          }}
                          className='cursor-pointer'
                        >
                          <Eye className='mr-2 h-4 w-4' />
                          Chi tiết
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(category.categoryId);
                            setName(category.name);
                            setSlug(category.slug);
                            setParentId(category.parentId ?? '');
                            setIsActive(category.isActive ?? true);
                            setAutoGenerate(false);
                            setIsAddEditDialogOpen(true);
                          }}
                          className='cursor-pointer'
                        >
                          <Edit2Icon className='mr-2 h-4 w-4' />
                          Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(category.categoryId);
                            setReassignTo('');
                            setShowDeleteConfirmation(true);
                          }}
                          className='cursor-pointer text-red-600'
                        >
                          <X className='mr-2 h-4 w-4' />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Category Detail Dialog */}
        <Dialog
          open={showCategoryDetailDialog}
          onOpenChange={setShowCategoryDetailDialog}
        >
          <DialogContent className='max-h-[90vh] w-[50vw] max-w-[900px]'>
            <DialogHeader>
              <DialogTitle>Chi tiết danh mục</DialogTitle>
              <DialogDescription>
                Thông tin chi tiết về danh mục này.
              </DialogDescription>
            </DialogHeader>
            <div className='mt-2'>
              <div className='grid grid-cols-12 items-start gap-x-4 gap-y-3'>
                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Tên danh mục:
                </div>
                <div className='col-span-9 text-sm text-gray-800'>
                  {selectedCategoryObj?.name ?? '—'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Slug:
                </div>
                <div className='col-span-9 text-sm text-gray-800'>
                  {selectedCategoryObj?.slug ?? '—'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Danh mục cha:
                </div>
                <div className='col-span-9 text-sm text-gray-800'>
                  {findParentCategory(selectedCategoryObj?.parentId) ??
                    'Top-level category'}
                </div>

                <div className='col-span-3 text-sm font-medium text-gray-600'>
                  Status:
                </div>
                <div className='col-span-9 text-sm'>
                  <span
                    className={`inline-block rounded-full px-2 py-1 text-xs ${selectedCategoryObj?.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                  >
                    {selectedCategoryObj?.isActive !== false
                      ? 'Active'
                      : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant='outline'
                onClick={() => setShowCategoryDetailDialog(false)}
              >
                Đóng
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={showDeleteConfirmation}
          onOpenChange={setShowDeleteConfirmation}
        >
          <DialogContent className='w-[80vw] max-w-[600px]'>
            <DialogHeader>
              <DialogTitle>Xác nhận xóa</DialogTitle>
              <DialogDescription>
                Bạn có chắc chắn muốn xóa{' '}
                <strong>{selectedCategoryObj?.name}</strong>? Hành động này
                không thể được hoàn tác.
              </DialogDescription>
            </DialogHeader>
            <div>
              <RadioGroup
                value={deleteAction ?? 'reassign'}
                onValueChange={(value) =>
                  setDeleteAction(value as 'reassign' | 'delete')
                }
                className='space-y-3'
              >
                <div className='mb-1 flex items-center gap-2 text-sm text-gray-700'>
                  <RadioGroupItem
                    value='reassign'
                    id='delete-action-reassign'
                  />
                  <Label htmlFor='delete-action-reassign'>
                    Gán lại tất cả danh mục con cho:
                  </Label>
                  <Select
                    value={reassignTo || TOP_LEVEL_CATEGORY_VALUE}
                    onValueChange={(value) =>
                      setReassignTo(
                        value === TOP_LEVEL_CATEGORY_VALUE ? '' : value,
                      )
                    }
                  >
                    <SelectTrigger className='ml-2 h-8 w-52'>
                      <SelectValue placeholder='None (top-level)' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TOP_LEVEL_CATEGORY_VALUE}>
                        None (top-level)
                      </SelectItem>
                      {categories
                        .filter((c) => c.categoryId !== selectedCategory)
                        .map((category) => (
                          <SelectItem
                            key={category.categoryId}
                            value={category.categoryId}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='mb-4 flex items-center gap-2 text-sm text-gray-700'>
                  <RadioGroupItem
                    value='delete'
                    id='delete-action-delete'
                  />
                  <Label htmlFor='delete-action-delete'>
                    Xóa vĩnh viễn tất cả danh mục con (không thể khôi phục).
                  </Label>
                </div>
              </RadioGroup>
              <div className='flex items-center gap-2 text-sm text-gray-700'>
                <Checkbox id='delete-confirmation' />
                <Label htmlFor='delete-confirmation'>
                  Tôi hiểu rằng hành động này không thể hoàn tác.
                </Label>
              </div>
            </div>
            <DialogFooter className='justify-end gap-2'>
              <Button
                variant='outline'
                onClick={() => setShowDeleteConfirmation(false)}
              >
                Hủy
              </Button>
              <Button
                variant='destructive'
                onClick={() =>
                  selectedCategory && handleDeleteCategory(selectedCategory)
                }
                className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
              >
                Xóa
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default CategoriesManagementPage;
