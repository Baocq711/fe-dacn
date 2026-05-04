'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

import {
  fetchProducts,
  fetchCategories,
} from '@/features/product/services/product.service';
import { deleteProductAction } from '@/features/product/actions/delete-product.action';
import type { Category, Product } from '@/features/product/types/product.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

const LIMIT = 20;

export default function ProductTable() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const urlSearch = searchParams.get('search') ?? '';
  const urlCategoryId = searchParams.get('categoryId') ?? '';
  const urlStatus = searchParams.get('status') ?? 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const pushQuery = useCallback(
    (updates: Record<string, string | number | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === '' || v === 'all') {
          params.delete(k);
        } else {
          params.set(k, String(v));
        }
      }
      router.push(`/admin/sales/products?${params.toString()}`);
    },
    [router, searchParams],
  );

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchProducts({
        page,
        limit: LIMIT,
        search: urlSearch || undefined,
        categoryId: urlCategoryId || undefined,
      });
      const filtered =
        urlStatus === 'active'
          ? res.products.filter((p) => p.isActive)
          : urlStatus === 'inactive'
            ? res.products.filter((p) => !p.isActive)
            : res.products;
      setProducts(filtered);
      setPagination(res.pagination);
    } catch {
      toast.error('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }, [page, urlSearch, urlCategoryId, urlStatus]);

  useEffect(() => {
    fetchCategories({ limit: 100 })
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushQuery({ search: value, page: 1 });
    }, 300);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const result = await deleteProductAction(deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (result.ok) {
      toast.success(result.message);
      void loadProducts();
    } else {
      toast.error(result.message);
    }
  };

  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.totalItems / LIMIT))
    : 1;

  return (
    <div className='w-full space-y-4'>
      {/* Toolbar */}
      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative min-w-56 flex-1'>
          <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
          <Input
            placeholder='Tìm kiếm sản phẩm...'
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            className='pl-9'
          />
        </div>

        <Select
          value={urlCategoryId || 'all'}
          onValueChange={(v) =>
            pushQuery({ categoryId: v === 'all' ? '' : v, page: 1 })
          }
        >
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Danh mục' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>Tất cả danh mục</SelectItem>
            {categories.map((c) => (
              <SelectItem
                key={c.categoryId}
                value={c.categoryId}
              >
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={urlStatus}
          onValueChange={(v) => pushQuery({ status: v, page: 1 })}
        >
          <SelectTrigger className='w-36'>
            <SelectValue placeholder='Trạng thái' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>Tất cả</SelectItem>
            <SelectItem value='active'>Đang bán</SelectItem>
            <SelectItem value='inactive'>Ẩn</SelectItem>
          </SelectContent>
        </Select>

        <Button
          asChild
          className='ml-auto bg-[#ff786c] text-white hover:bg-[#ff786c]/80'
        >
          <Link href='/admin/sales/products/create'>
            <Plus className='mr-1.5 h-4 w-4' />
            Thêm sản phẩm
          </Link>
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className='space-y-2'>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className='h-12 w-full rounded-md'
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className='py-16 text-center text-sm text-gray-500'>
          Không có sản phẩm nào.
        </div>
      ) : (
        <div className='overflow-x-auto rounded-lg border border-gray-100'>
          <Table>
            <TableHeader>
              <TableRow className='bg-gray-50'>
                <TableHead className='w-14' />
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead className='text-right'>Giá gốc</TableHead>
                <TableHead className='text-center'>Trạng thái</TableHead>
                <TableHead className='text-center'>Ngày tạo</TableHead>
                <TableHead className='w-20 text-center'>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow
                  key={product.productId}
                  className='cursor-pointer hover:bg-gray-50'
                  onClick={() =>
                    router.push(`/admin/sales/products/${product.productId}`)
                  }
                >
                  <TableCell>
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        width={40}
                        height={40}
                        className='h-10 w-10 rounded-md object-cover'
                        unoptimized
                      />
                    ) : (
                      <div className='h-10 w-10 rounded-md bg-gray-100' />
                    )}
                  </TableCell>
                  <TableCell>
                    <p className='max-w-56 truncate font-medium text-gray-900'>
                      {product.name}
                    </p>
                    <p className='text-xs text-gray-400'>
                      {product.productId.slice(0, 8)}…
                    </p>
                  </TableCell>
                  <TableCell className='text-sm text-gray-600'>
                    {product.categoryId
                      ? (categories.find(
                          (c) => c.categoryId === product.categoryId,
                        )?.name ?? '—')
                      : '—'}
                  </TableCell>
                  <TableCell className='text-right text-sm font-medium'>
                    {product.basePrice != null
                      ? product.basePrice.toLocaleString('vi-VN') + ' ₫'
                      : '—'}
                  </TableCell>
                  <TableCell className='text-center'>
                    {product.isActive !== false ? (
                      <span className='rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800'>
                        Đang bán
                      </span>
                    ) : (
                      <span className='rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600'>
                        Ẩn
                      </span>
                    )}
                  </TableCell>
                  <TableCell className='text-center text-sm text-gray-500'>
                    {product.createdAt
                      ? new Date(product.createdAt).toLocaleDateString('vi-VN')
                      : '—'}
                  </TableCell>
                  <TableCell className='text-center'>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-red-500 hover:bg-red-50 hover:text-red-700'
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(product.productId);
                      }}
                      aria-label='Xóa sản phẩm'
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className='flex items-center justify-between pt-2'>
          <p className='text-sm text-gray-500'>
            Trang {page} / {totalPages}
            {pagination && ` · ${pagination.totalItems} sản phẩm`}
          </p>
          <div className='flex gap-1'>
            <Button
              variant='outline'
              size='sm'
              disabled={page <= 1}
              onClick={() => pushQuery({ page: page - 1 })}
            >
              <ChevronLeft className='h-4 w-4' />
            </Button>
            <Button
              variant='outline'
              size='sm'
              disabled={page >= totalPages}
              onClick={() => pushQuery({ page: page + 1 })}
            >
              <ChevronRight className='h-4 w-4' />
            </Button>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Sản phẩm sẽ bị xóa vĩnh viễn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className='bg-red-600 hover:bg-red-700'
            >
              {deleting && <Loader2 className='mr-1.5 h-4 w-4 animate-spin' />}
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
