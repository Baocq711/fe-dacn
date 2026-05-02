'use client';
import Image from 'next/image';

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { X, Search, Star, Check, ArrowUpDown } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Checkbox } from '@/components/ui/checkbox';
import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { FilterIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import productsList from '@/lib/mockData/mockProduct';

interface Product {
  id: string;
  name: string;
  base_price: number;
  is_active: boolean;
  slug: string;
}

const _mockProducts: Product[] = [
  {
    id: 'prod-0001',
    name: 'Áo thun basic trắng',
    base_price: 199000,
    is_active: true,
    slug: 'ao-thun-basic-trang',
  },
  {
    id: 'prod-0002',
    name: 'Quần jeans slim fit',
    base_price: 450000,
    is_active: true,
    slug: 'quan-jeans-slim-fit',
  },
  {
    id: 'prod-0003',
    name: 'Áo khoác bomber',
    base_price: 650000,
    is_active: false,
    slug: 'ao-khoac-bomber',
  },
  {
    id: 'prod-0004',
    name: 'Váy midi hoa nhí',
    base_price: 350000,
    is_active: true,
    slug: 'vay-midi-hoa-nhi',
  },
  {
    id: 'prod-0005',
    name: 'Giày sneaker trắng',
    base_price: 890000,
    is_active: true,
    slug: 'giay-sneaker-trang',
  },
];

export default function ProductTable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'image', label: 'Image' },
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price' },
    { key: 'description', label: 'Description' },

    { key: 'category', label: 'Category' },
    { key: 'brand', label: 'Brand' },
    { key: 'variants', label: 'Variants' },
    { key: 'stock', label: 'Stock' },
    { key: 'rating', label: 'Rating' },
    { key: 'status', label: 'Status' },

    { key: 'dateModified', label: 'Date Modified' },
  ];

  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const [_searchInput, _setSearchInput] = useState(search);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const isLoading = false;
  const [filters, setFilters] = useState({
    query: '',
    status: null as string | null,
  });
  const [_isAddEditDialogOpen, _setIsAddEditDialogOpen] = useState(false);
  const [_name, _setName] = useState('');
  const [_showProductInfo, _setShowProductInfo] = useState(false);

  // const products: Product[] = data?.data?.products ?? [];
  const products = productsList;
  const [sortBy, setSortBy] = useState('id_asc');
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery = product.name
        .toLowerCase()
        .includes(filters.query.toLowerCase());
      const matchesStatus = filters.status
        ? product.status === filters.status
        : true;
      return matchesQuery && matchesStatus;
    });
  }, [filters.query, filters.status, products]);
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const [key, dir] = sortBy.split('_');
    const av = (a as any)[key];
    const bv = (b as any)[key];

    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;

    if (typeof av === 'string' && typeof bv === 'string') {
      return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    }

    if (typeof av === 'number' && typeof bv === 'number') {
      return dir === 'asc' ? av - bv : bv - av;
    }
    if (av instanceof Date && bv instanceof Date) {
      return dir === 'asc'
        ? av.getTime() - bv.getTime()
        : bv.getTime() - av.getTime();
    }
    if (typeof av === 'boolean' && typeof bv === 'boolean') {
      return dir === 'asc'
        ? av === bv
          ? 0
          : av
            ? -1
            : 1
        : av === bv
          ? 0
          : av
            ? 1
            : -1;
    }
    if (typeof av === 'string' && typeof bv === 'number') {
      return dir === 'asc'
        ? av.localeCompare(String(bv))
        : String(bv).localeCompare(av);
    }
    if (typeof av === 'number' && typeof bv === 'string') {
      return dir === 'asc'
        ? String(av).localeCompare(bv)
        : bv.localeCompare(String(av));
    }
    if (typeof av === 'string' && bv instanceof Date) {
      return dir === 'asc'
        ? av.localeCompare(bv.toISOString())
        : bv.toISOString().localeCompare(av);
    }

    // Fallback to string compare
    const aStr = String(av);
    const bStr = String(bv);
    return dir === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
  });
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / 10));

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(newPage));
    router.push(`/admin/products?${params.toString()}`);
  };

  const [_selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [_openReview, _setOpenReview] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const _handleDelete = (id: string) => {
    // TODO: call API to delete product, then refresh list
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      alert(`Đã xóa sản phẩm ${id} (mock)`);
    }
  };

  return (
    <div className='w-full'>
      {/* Top row: Add new button */}
      <div className='mb-4 w-full'>
        <div className='flex items-center justify-start'>
          <div className='relative w-full max-w-md'>
            <Search className='absolute top-3 left-3 h-4 w-4 text-gray-400' />
            <Input
              type='text'
              placeholder='Search products...'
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
                aria-label='Filter products'
                className='ml-2 rounded-md px-2 py-2 transition-colors hover:text-white hover:ring-[#ff786cff]'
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
                onClick={() => setFilters((f) => ({ ...f, status: 'active' }))}
                className='cursor-pointer'
              >
                Applied Products
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  setFilters((f) => ({ ...f, status: 'inactive' }))
                }
                className='cursor-pointer'
              >
                Inactive Products
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setFilters((f) => ({ ...f, status: null }))}
                className='cursor-pointer'
              >
                Clear Filter
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {/* onClick={() => router.push('/admin/sales/products/categories/add')} */}
          <div className='ml-auto'>
            <Button
              variant='outline'
              className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
              onClick={() => {
                router.push('/admin/sales/products/create');
              }}
            >
              <Plus className='mr-1 h-4 w-4' />
              Add Product
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className='space-y-3'>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton
              key={i}
              className='h-12 w-full'
            />
          ))}
        </div>
      ) : // isError ? (
      //   <p className='py-8 text-center text-gray-500'>
      //     Failed to load products. Please try again.
      //   </p>
      // ) :
      products.length === 0 ? (
        <p className='py-8 text-center text-gray-500'>No products found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-10'>
                <Checkbox
                  checked={
                    filteredProducts.length > 0 &&
                    filteredProducts.every((p) => selectedIds.includes(p.id))
                  }
                  onCheckedChange={(checked) =>
                    setSelectedIds(
                      checked === true ? filteredProducts.map((p) => p.id) : [],
                    )
                  }
                />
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
                    <ArrowUpDown className='h-3 w-3' />
                  </div>
                </TableHead>
              ))}
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {sortedProducts.map((product) => (
              <TableRow
                key={product.id}
                className='hover:bg-gray-50'
                onClick={() => {
                  setSelectedProduct(product.id);
                  router.push(`/admin/sales/products/${product.id}`);
                }}
              >
                <TableCell className='w-10'>
                  <Checkbox
                    checked={selectedIds.includes(product.id)}
                    onCheckedChange={(checked) => {
                      if (checked === true) {
                        setSelectedIds((prev) => [...prev, product.id]);
                      } else {
                        setSelectedIds((prev) =>
                          prev.filter((id) => id !== product.id),
                        );
                      }
                    }}
                  />
                </TableCell>
                <TableCell>{product.id}</TableCell>
                <TableCell>
                  <Image
                    src={product.image || '/placeholder-product.png'}
                    alt={product.name}
                    width={40}
                    height={40}
                    className='h-10 w-10 rounded object-cover'
                    unoptimized
                  />
                </TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>
                  $
                  {product.variants.length > 0
                    ? Math.max(...product.variants.map((v) => v.price)).toFixed(
                        2,
                      )
                    : 'N/A'}
                </TableCell>
                <TableCell className='max-w-37.5 truncate'>
                  {product.description}
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.brand}</TableCell>
                <TableCell>
                  {product.variants ? (
                    <div className='flex flex-col gap-1'>
                      {(() => {
                        const names = product.variants.map((v) => v.name);

                        return names.map((name, index) => {
                          if (index > 0) return null; // chỉ hiện variant đầu tiên

                          const extraCount = names.length - 1;

                          return (
                            <div
                              key={name}
                              className='flex items-center gap-2'
                            >
                              <span className='text-sm font-medium'>
                                {name}
                              </span>

                              {extraCount > 0 && (
                                <span className='text-sm text-gray-500'>
                                  +{extraCount}
                                </span>
                              )}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  ) : (
                    <span className='text-sm text-gray-500'>N/A</span>
                  )}
                </TableCell>
                <TableCell>
                  {product.variants.reduce((total, v) => total + v.stock, 0)}
                </TableCell>
                <TableCell>
                  <div className='flex items-center gap-1'>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${
                          index < product.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  {product.status === 'active' ? (
                    <span className='inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800'>
                      Active
                    </span>
                  ) : (
                    <span className='inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800'>
                      Inactive
                    </span>
                  )}
                </TableCell>
                <TableCell className='text-center'>
                  {new Date(product.dateModified).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant='ghost'
                        size='icon'
                        aria-label='Product actions'
                      >
                        <MoreVertical className='h-4 w-4' />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align='end'
                      className='w-40'
                    >
                      {/* <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProduct(product.id);
                                setShowProductInfo(true);
                            }} className='cursor-pointer'>
                          <Eye className='h-4 w-4 mr-2' />
                          View  Product
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem onClick={() => router.push(`/admin/sales/products/edit/${product.id}`)} className='cursor-pointer'>
                          <Edit2Icon className='h-4 w-4 mr-2' />
                          Edit Product
                        </DropdownMenuItem> */}
                      <DropdownMenuItem className='cursor-pointer text-red-600'>
                        {/* <Trash2Icon className='h-4 w-4 mr-2' />
                          Delete Product */}
                        {product.status === 'active' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDeleteDialog(true);
                              setSelectedProduct(product.id);
                            }}
                            className='inline-flex items-center gap-1 text-sm font-medium text-red-800'
                          >
                            <X className='h-3 w-3 text-red-800' />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProduct(product.id);
                              // api call to activate product
                            }}
                            className='inline-flex items-center gap-1 text-sm font-medium text-green-800'
                          >
                            <Check className='h-3 w-3' />
                            Activate
                          </button>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <Dialog
            open={openDeleteDialog}
            onOpenChange={setOpenDeleteDialog}
          >
            <DialogContent
              onClick={(e) => e.stopPropagation()}
              className='max-h-[80vh] overflow-auto sm:max-w-md'
            >
              <DialogHeader>
                <DialogTitle>Confirm Deactivation</DialogTitle>
                <DialogDescription>
                  Are you sure you want to deactivate this product? This action
                  cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setOpenDeleteDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  className='bg-red-600 text-white hover:bg-red-700'
                  onClick={() => {
                    setOpenDeleteDialog(false);
                  }}
                >
                  Deactivate
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Table>
      )}

      {/* Pagination */}
      {products.length > 0 && totalPages > 1 && (
        <div className='flex justify-center gap-2 pt-4'>
          <Button
            variant='outline'
            size='sm'
            disabled={page <= 1}
            onClick={() => handlePageChange(page - 1)}
          >
            Previous
          </Button>
          <span className='flex items-center px-3 text-sm text-gray-600'>
            Page {page} of {totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            disabled={page >= totalPages}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
