'use client';

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowUpDown,
  MoreVertical,
  Eye,
  FilterIcon,
  Search,
  Plus,
  Edit2Icon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { Input } from '@/components/ui/input';
import {
  fetchPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
} from '@/features/product/services/promotion.service';
import type { Promotion } from '@/features/product/types/promotion.types';
import { ymdToRFC3339 } from '@/lib/utils';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const VoucherManagementPage = () => {
  const columns = [
    { key: 'couponCode', label: 'Voucher Code' },
    { key: 'description', label: 'Description' },
    { key: 'discountType', label: 'Type' },
    { key: 'discountValue', label: 'Discount Value' },
    { key: 'startDate', label: 'Valid From' },
    { key: 'endDate', label: 'Valid To' },
    { key: 'isActive', label: 'Status' },
  ];
  const [sortBy, setSortBy] = useState('id_asc');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('percentage');
  // const [discountValue, setDiscountValue] = useState(0);
  const [amount, setAmount] = useState(0);
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');

  const [filters, setFilters] = useState({
    query: '',
    status: null as string | null,
  });
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [_loadingData, setLoadingData] = useState(true);
  // const router = useRouter();
  const [showVoucherInfo, setShowVoucherInfo] = useState(false);
  const filteredVouchers = useMemo(() => {
    return promotions.filter((promo) => {
      const matchesQuery =
        (promo.couponCode ?? '')
          .toLowerCase()
          .includes(filters.query.toLowerCase()) ||
        promo.name.toLowerCase().includes(filters.query.toLowerCase());
      if (!filters.status) return matchesQuery;
      const now = new Date();
      const end = promo.endDate
        ? new Date(promo.endDate)
        : new Date(now.getTime() + 86400000);
      if (filters.status === 'active')
        return matchesQuery && promo.isActive === true && end > now;
      if (filters.status === 'inactive')
        return matchesQuery && promo.isActive === false;
      if (filters.status === 'expired') return matchesQuery && end < now;
      return matchesQuery;
    });
  }, [filters, promotions]);
  const sortedVouchers = [...filteredVouchers].sort((a, b) => {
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
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [status, setStatus] = useState('active');
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [name, _setName] = useState('');
  // const [slug, setSlug] = useState('');
  // const generatedSlug = useMemo(() => {
  // return name
  //     .toLowerCase()
  //     .trim()
  //     .replace(/\s+/g, '-')
  // }, [name])
  const [generatedCode] = useState(
    () => `VC${Date.now().toString().slice(-6)}`,
  );
  const [selectedVoucher, setSelectedVoucher] = useState<string | null>(null);
  const selectedVoucherObj =
    selectedVoucher != null
      ? (promotions.find((v) => v.promotionId === selectedVoucher) ?? null)
      : null;
  const [_userSlide, setUserSlide] = useState(0);
  const [_usageSlide, setUsageSlide] = useState(0);
  const [minOrder, setMinOrder] = useState(0);

  useEffect(() => {
    setUserSlide(0);
    setUsageSlide(0);
  }, [selectedVoucher]);

  useEffect(() => {
    setLoadingData(true);
    fetchPromotions({ page: 1, limit: 100 })
      .then((res) => setPromotions(res.promotions ?? []))
      .catch(() => toast.error('Failed to load promotions'))
      .finally(() => setLoadingData(false));
  }, []);

  const loadPromotions = () => {
    fetchPromotions({ page: 1, limit: 100 })
      .then((res) => setPromotions(res.promotions ?? []))
      .catch(() => toast.error('Failed to reload promotions'));
  };

  const handleSaveVoucher = async () => {
    const discountType: 'percentage' | 'fixed_amount' =
      type === 'fixed' ? 'fixed_amount' : 'percentage';
    const startDateRFC = ymdToRFC3339(validFrom);
    const endDateRFC = ymdToRFC3339(validTo);
    try {
      if (selectedVoucher) {
        await updatePromotion(selectedVoucher, {
          name: name || (autoGenerate ? generatedCode : code),
          description: description || undefined,
          discountValue: amount,
          minOrderAmount: minOrder,
          startDate: startDateRFC,
          endDate: endDateRFC,
          isActive: status === 'active',
        });
        toast.success('Voucher updated');
      } else {
        if (!startDateRFC || !endDateRFC) {
          toast.error('Vui lòng nhập ngày hiệu lực');
          return;
        }
        await createPromotion({
          name: name || (autoGenerate ? generatedCode : code),
          couponCode: autoGenerate ? generatedCode : code,
          description: description || undefined,
          discountType,
          discountValue: amount,
          targetType: 'order',
          minOrderAmount: minOrder,
          startDate: startDateRFC,
          endDate: endDateRFC,
          isActive: status === 'active',
        });
        toast.success('Voucher created');
      }
      setIsAddEditDialogOpen(false);
      loadPromotions();
    } catch {
      toast.error('Failed to save voucher');
    }
  };

  const handleDeleteVoucher = async (promotionId: string) => {
    try {
      await deletePromotion(promotionId);
      toast.success('Voucher deleted');
      loadPromotions();
    } catch {
      toast.error('Failed to delete voucher');
    }
  };

  return (
    <div className='mt-6 flex flex-col gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='w-full'>
        <div className='flex w-full items-center justify-between pr-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-4 text-2xl font-bold'>Quản lí voucher</h1>
            <p className='ml-4 text-gray-600'>
              Tạo và quản lý các voucher khuyến mãi cho khách hàng
            </p>
          </div>

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              {/* <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/sales/products">
                            Products &gt;
                        </BreadcrumbLink>
                        </BreadcrumbItem> */}
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Quản lí voucher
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
                placeholder='Search vouchers...'
                value={filters.query}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, query: e.target.value }))
                }
                className='w-full rounded-md border px-3 py-2 pl-10'
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Filter vouchers'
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
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'active' }))
                  }
                  className='cursor-pointer'
                >
                  Vouchers Đã Áp Dụng
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setFilters((f) => ({ ...f, status: 'inactive' }))
                  }
                  className='cursor-pointer'
                >
                  Vouchers Không Hoạt Động
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setFilters((f) => ({ ...f, status: null }))}
                  className='cursor-pointer'
                >
                  Xóa Bộ Lọc
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className='ml-auto'>
              <Button
                variant='outline'
                className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
                onClick={() => {
                  setSelectedIds([]);
                  setSelectedVoucher(null);
                  setAutoGenerate(true);
                  setIsAddEditDialogOpen(true);
                }}
              >
                <Plus className='mr-1 h-4 w-4' />
                Thêm Voucher
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-10'>
                <Checkbox
                  checked={
                    filteredVouchers.length > 0 &&
                    filteredVouchers.every((v) =>
                      selectedIds.includes(v.promotionId),
                    )
                  }
                  onCheckedChange={(checked) =>
                    setSelectedIds(
                      checked ? filteredVouchers.map((v) => v.promotionId) : [],
                    )
                  }
                  className='cursor-pointer'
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
            {sortedVouchers.map((voucher) => (
              <TableRow
                key={voucher.promotionId}
                className={
                  selectedIds.includes(voucher.promotionId) ? 'bg-gray-100' : ''
                }
              >
                <TableCell className='w-10'>
                  <Checkbox
                    checked={selectedIds.includes(voucher.promotionId)}
                    onCheckedChange={(checked) =>
                      setSelectedIds((ids) =>
                        checked
                          ? [...ids, voucher.promotionId]
                          : ids.filter((id) => id !== voucher.promotionId),
                      )
                    }
                    className='cursor-pointer'
                  />
                </TableCell>
                <TableCell>{voucher.couponCode ?? '—'}</TableCell>
                <TableCell>{voucher.description ?? '—'}</TableCell>
                <TableCell>
                  {voucher.discountType === 'percentage'
                    ? 'Percentage (%)'
                    : 'Fixed Amount (₫)'}
                </TableCell>
                <TableCell>
                  {voucher.discountType === 'percentage'
                    ? `${voucher.discountValue}%`
                    : `${voucher.discountValue.toLocaleString('vi-VN')}₫`}
                </TableCell>
                <TableCell>
                  {voucher.startDate
                    ? new Date(voucher.startDate).toLocaleDateString()
                    : '—'}
                </TableCell>
                <TableCell>
                  {voucher.endDate
                    ? new Date(voucher.endDate).toLocaleDateString()
                    : '—'}
                </TableCell>
                <TableCell>
                  {(() => {
                    const now = new Date();
                    const end = voucher.endDate
                      ? new Date(voucher.endDate)
                      : new Date(now.getTime() + 86400000);
                    const statusLabel = !voucher.isActive
                      ? 'inactive'
                      : end < now
                        ? 'expired'
                        : 'active';
                    return (
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${statusLabel === 'active'
                          ? 'bg-green-100 text-green-800'
                          : statusLabel === 'inactive'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-red-100 text-red-800'
                          }`}
                      >
                        {statusLabel.charAt(0).toUpperCase() +
                          statusLabel.slice(1)}
                      </span>
                    );
                  })()}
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
                    <DropdownMenuContent
                      align='end'
                      className='w-40'
                    >
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIds([voucher.promotionId]);
                          setSelectedVoucher(voucher.promotionId);
                          setShowVoucherInfo(true);
                        }}
                        className='cursor-pointer'
                      >
                        <Eye className='mr-2 h-4 w-4' />
                        Xem Chi Tiết
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVoucher(voucher.promotionId);
                          setCode(voucher.couponCode ?? '');
                          setDescription(voucher.description ?? '');
                          setType(
                            voucher.discountType === 'fixed_amount'
                              ? 'fixed'
                              : voucher.discountType,
                          );
                          setAmount(voucher.discountValue);
                          setMinOrder(voucher.minOrderAmount ?? 0);
                          setValidFrom(voucher.startDate?.slice(0, 10) ?? '');
                          setValidTo(voucher.endDate?.slice(0, 10) ?? '');
                          setStatus(voucher.isActive ? 'active' : 'inactive');
                          setAutoGenerate(false);
                          setIsAddEditDialogOpen(true);
                        }}
                        className='cursor-pointer'
                      >
                        <Edit2Icon className='mr-2 h-4 w-4' />
                        Sửa
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteVoucher(voucher.promotionId);
                        }}
                        className='cursor-pointer text-red-600'
                      >
                        Xóa
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Dialog
        open={isAddEditDialogOpen}
        onOpenChange={setIsAddEditDialogOpen}
      >
        <DialogContent className='max-h-[90vh] w-[50vw] max-w-225 overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>
              {selectedIds.length === 1 ? 'Edit Voucher' : 'Add New Voucher'}
            </DialogTitle>
            <DialogDescription>
              {selectedIds.length === 1
                ? 'Modify the details of the selected voucher.'
                : 'Fill in the details to create a new voucher.'}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4'>
            {/* Code + Type */}
            <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Mã Voucher</label>
                <div className='flex items-center gap-3'>
                  <Input
                    value={autoGenerate ? generatedCode : code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={autoGenerate}
                    placeholder='Nhập mã voucher'
                    className={
                      autoGenerate ? 'cursor-not-allowed bg-gray-100' : ''
                    }
                  />

                  <button
                    type='button'
                    onClick={() => {
                      setAutoGenerate((prev) => {
                        const next = !prev;
                        if (!next) setCode(generatedCode);
                        return next;
                      });
                    }}
                    className={`flex h-6 w-12 items-center rounded-full p-1 ${autoGenerate ? 'bg-primary' : 'bg-gray-300'
                      }`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${autoGenerate ? 'translate-x-3' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>
                <p className='text-xs text-gray-500'>
                  {autoGenerate
                    ? 'Mã voucher sẽ được tự động tạo khi lưu.'
                    : 'Tắt chế độ tự động để nhập mã tùy chỉnh.'}
                </p>
              </div>
              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Minimum Order</label>
                <Input
                  type='number'
                  value={minOrder}
                  onChange={(e) => setMinOrder(Number(e.target.value))}
                  placeholder='Nhập giá trị đơn hàng tối thiểu'
                />
              </div>

              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Loại Voucher</label>
                <Select
                  value={type}
                  onValueChange={setType}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Select type' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='percentage'>Phần trăm (%)</SelectItem>
                    <SelectItem value='fixed'>Số tiền cố định (₫)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Discount + Status */}
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Giá Trị Giảm Giá</label>
                <Input
                  type='number'
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder='Nhập giá trị giảm giá'
                  className='h-9'
                />
              </div>

              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Trạng Thái</label>
                <Select
                  value={status}
                  onValueChange={setStatus}
                >
                  <SelectTrigger className='h-9 rounded-md border px-3 shadow-xs'>
                    <SelectValue placeholder='Select status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='active'>Hoạt động</SelectItem>
                    <SelectItem value='inactive'>Không hoạt động</SelectItem>
                    <SelectItem value='expired'>Hết hạn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Valid date */}
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Hiệu lực từ</label>
                <Input
                  type='date'
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                />
              </div>

              <div className='flex flex-col gap-2'>
                <label className='text-sm font-medium'>Hiệu lực đến</label>
                <Input
                  type='date'
                  value={validTo}
                  onChange={(e) => setValidTo(e.target.value)}
                />
              </div>
            </div>

            {/* Description */}
            <div className='flex flex-col gap-2'>
              <label className='text-sm font-medium'>Mô tả</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className='w-full rounded-md border px-3 py-2'
                rows={4}
                placeholder='Nhập mô tả voucher'
              />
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
              className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80'
              onClick={handleSaveVoucher}
            >
              {selectedVoucher ? 'Lưu Thay Đổi' : 'Thêm Voucher'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={showVoucherInfo}
        onOpenChange={(open: any) => {
          setShowVoucherInfo(open);
          if (!open) {
            setSelectedVoucher(null);
          }
        }}
      >
        <DialogContent className='max-h-[90vh] w-[50vw] max-w-225 overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>
              {selectedVoucherObj?.couponCode ||
                selectedVoucherObj?.name ||
                'Voucher Information'}
            </DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về voucher. Bạn có thể chỉnh sửa hoặc xóa
              voucher này từ trang quản lý.
            </DialogDescription>
          </DialogHeader>

          <div className='mt-4 mb-4 grid grid-cols-12 gap-x-4 gap-y-4 border-b pb-4'>
            <div className='col-span-3 font-medium text-gray-600'>
              Mã Voucher:
            </div>
            <div className='col-span-9'>
              {selectedVoucherObj?.couponCode || 'N/A'}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>
              Tên Voucher:
            </div>
            <div className='col-span-9'>
              {selectedVoucherObj?.name || 'N/A'}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>Mô tả:</div>
            <div className='col-span-9'>
              {selectedVoucherObj?.description || 'No description'}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>
              Loại Giảm Giá:
            </div>
            <div className='col-span-9 capitalize'>
              {selectedVoucherObj?.discountType === 'percentage'
                ? 'Phần trăm (%)'
                : 'Số tiền cố định (₫)'}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>
              Discount:
            </div>
            <div className='col-span-9'>
              {selectedVoucherObj?.discountType === 'percentage'
                ? `${selectedVoucherObj?.discountValue}%`
                : `${selectedVoucherObj?.discountValue?.toLocaleString('vi-VN')}₫`}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>
              Hiệu lực đến:
            </div>
            <div className='col-span-9'>
              {selectedVoucherObj?.startDate
                ? new Date(selectedVoucherObj.startDate).toLocaleDateString()
                : '—'}
              {' to '}
              {selectedVoucherObj?.endDate
                ? new Date(selectedVoucherObj.endDate).toLocaleDateString()
                : '—'}
            </div>

            <div className='col-span-3 font-medium text-gray-600'>
              Trạng thái:
            </div>
            <div className='col-span-9'>
              {(() => {
                if (!selectedVoucherObj) return null;
                const now = new Date();
                const end = selectedVoucherObj.endDate
                  ? new Date(selectedVoucherObj.endDate)
                  : new Date(now.getTime() + 86400000);
                const statusLabel = !selectedVoucherObj.isActive
                  ? 'inactive'
                  : end < now
                    ? 'expired'
                    : 'active';
                return (
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${statusLabel === 'active'
                      ? 'bg-green-100 text-green-700'
                      : statusLabel === 'expired'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                      }`}
                  >
                    {statusLabel}
                  </span>
                );
              })()}
            </div>
            <div className='col-span-3 font-medium text-gray-600'>
              Minimum Order:
            </div>
            <div className='col-span-9'>
              {selectedVoucherObj?.minOrderAmount != null
                ? `${selectedVoucherObj.minOrderAmount.toLocaleString('vi-VN')}₫`
                : 'N/A'}
            </div>
            {selectedVoucherObj?.maxDiscountAmount != null && (
              <>
                <div className='col-span-3 font-medium text-gray-600'>
                  Max Discount:
                </div>
                <div className='col-span-9'>
                  {selectedVoucherObj.maxDiscountAmount.toLocaleString('vi-VN')}
                  ₫
                </div>
              </>
            )}
            {selectedVoucherObj?.usageLimit != null && (
              <>
                <div className='col-span-3 font-medium text-gray-600'>
                  Giới hạn Sử dụng:
                </div>
                <div className='col-span-9'>
                  {selectedVoucherObj.usageLimit}
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setShowVoucherInfo(false)}
            >
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VoucherManagementPage;
