'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpDown, Loader2, Package, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Filter, FilterIcon, MoreVertical, Search, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import refundsList from '@/lib/mockData/mockRefund';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import orderList from "@/lib/mockData/mockOrder";

type RefundStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REFUNDED';

const STATUS_TABS: { label: string; value: RefundStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Từ chối', value: 'REJECTED' },
  { label: 'Hoàn tiền', value: 'REFUNDED' },
  
];

const STATUS_COLORS: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    REFUNDED: 'bg-blue-100 text-blue-800',
};

const NEXT_STATUS: Partial<Record<RefundStatus, RefundStatus>> = {
    
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    REJECTED: 'REJECTED',
    REFUNDED: 'REFUNDED',
    
};

const NEXT_STATUS_LABEL: Partial<Record<RefundStatus, string>> = {
    PENDING: 'Chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    REJECTED: 'Từ chối',
    REFUNDED: 'Đã hoàn tiền',
};

const columns = [
    { key: 'id', label: 'Request ID' },
    { key: 'customer', label: 'Customer' },
    { key: 'orderId', label: 'Order ID' },
    { key: 'date', label: 'Order Date' },
    { key: 'items', label: 'Items' },
    { key: 'amount', label: 'Total Amount' },
    { key: 'method', label: 'Refund Method' },
    { key: 'status', label: 'Status' },
];

// Refund detail dialog for quick preview
const RefundPreview = ({
    id,
    open,
    onClose,
    onUpdateRefundStatus,
    refundProp,
}: {
    id: string;
    open: boolean;
    onClose: () => void;
    onUpdateRefundStatus?: (refundId: string, status: RefundStatus) => void;
    refundProp?: any;
}) => {
    const refund = refundProp ?? refundsList.find(r => r.id === id);
    const isLoading = false;
    type refundPreviewItem = {
        id: string;
        name: string;
        quantity: number;
        price: number;
        images?: string[];
    }
    const items: refundPreviewItem[] = (refund?.items ?? []).map((item: any, index: number) => ({
        id: item.id ?? `${refund?.id ?? 'refund'}-item-${index}`,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        images: item.images,
    }));

    return (
    <Dialog
        open={open}
        onOpenChange={onClose}
    >
        <DialogContent className="w-[50vw] max-w-[1400px] max-h-[90vh] overflow-auto">
            <DialogHeader>
                        <DialogTitle className="text-lg font-bold pl-4">Chi tiết yêu cầu #{(refund?.id ?? id ?? '').slice(0, 8)}</DialogTitle>
            </DialogHeader>
            {isLoading ? (
            <div className='flex justify-center py-8'>
                <Loader2 className='h-6 w-6 animate-spin' />
            </div>
            ) : refund ? (
                <div className="rounded-2xl p-4">
                    {/* Refund info */}
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <p><span className="font-medium text-gray-600">Customer:</span> {refund?.customer || 'N/A'}</p>
                        <p><span className="font-medium text-gray-600">Order ID:</span> #{refund?.orderId || 'N/A'}</p>
                        <p><span className="font-medium text-gray-600">Date:</span> {new Date(refund?.date || 0).toLocaleString()}</p>
                        <p><span className="font-medium text-gray-600">Amount:</span> {refund?.amount?.toLocaleString('vi-VN')}₫</p>
                        <p><span className="font-medium text-gray-600">Method:</span> {refund?.method || 'N/A'}</p>
                        <p className="mb-6">
                            <span className="font-medium text-gray-600">Status:</span>
                            <Select
                                value={refund.status}
                                onValueChange={(value) => onUpdateRefundStatus?.(refund.id, value as RefundStatus)}
                            >
                                <SelectTrigger className={`h-8 ml-2 w-44 ${STATUS_COLORS[refund.status] ?? 'bg-gray-100 text-gray-600'}`}>
                                    <SelectValue placeholder='Select status' />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(NEXT_STATUS_LABEL).map(([key, label]) => (
                                        <SelectItem key={key} value={key}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </p>
                        </div>
                    </div>

                    {/* Refund items */}
                    <div className='border-t'>
                        <h3 className="text-lg font-semibold mb-3 mt-6">Refund Items</h3>
                        <div className="space-y-3 border rounded-xl p-3">
                            {items.map((item, index) => (
                                <div key={item.id ?? `${item.name}-${index}`} className="flex items-center gap-4 p-3 hover:bg-gray-50 transition">
                            {item.images?.length ? (
                                <Image
                                  src={item.images[0]}
                                  alt={item.name}
                                  width={60}
                                  height={60}
                                  className="rounded-lg object-cover"
                                  unoptimized
                                />
                            ) : (
                                <div className="w-[60px] h-[60px] bg-gray-100 rounded-lg" />
                            )}

                            <div className="flex-1">
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                            </div>

                            <p className="font-semibold text-primary">
                                {item.price.toLocaleString('vi-VN')}₫
                            </p>
                            </div>
                        ))}
                        </div>
                    </div>

                    {/* Reason and attachment */}
                    <div>
                        <h3 className="text-lg font-semibold mb-3 mt-6">Reason</h3>
                        <p className="text-gray-600">{refund?.reason || 'N/A'}</p>
                        <h3 className="text-lg font-semibold mb-3">Attachment</h3>

                        <div className="flex flex-row gap-4 flex-wrap">
                            {(() => {
                                const attachments = Array.isArray(refund?.attachment)
                                    ? refund.attachment
                                    : refund?.attachment
                                    ? [refund.attachment]
                                    : [];

                                if (attachments.length === 0) {
                                    return <p className="text-gray-500">No attachments</p>;
                                }

                                return attachments.map((att: any, index: number) => {
                                    const src = att?.image ?? att?.url;

                                    if (!src) {
                                        return (
                                            <div key={att?.id ?? index} className="mb-3 h-24 w-24 rounded-lg bg-gray-100" />
                                        );
                                    }

                                    return (
                                        <div key={att?.id ?? index} className="mb-3">
                                            <Image
                                                src={src}
                                                alt={att?.name ?? `attachment-${index}`}
                                                width={96}
                                                height={96}
                                                className="h-24 w-24 rounded-lg object-cover"
                                                unoptimized
                                            />
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>

                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <label className="block text-lg font-semibold text-gray-700">
                            Preferred Solution
                            {refund?.solution ? (
                                <p className="text-gray-500 text-sm">{refund.solution}</p>
                            ) : (
                                <p className="text-gray-500 text-sm">N/A</p>
                            )}
                        </label>
                        <label className="block text-lg font-semibold text-gray-700">
                            Preferred Payment Method
                            {refund?.method ? (
                                <p className="text-gray-500 text-sm">{refund.method}</p>
                            ) : (
                                <p className="text-gray-500 text-sm">N/A</p>
                            )}

                        </label>

                    </div>

                </div>
            ) : (
            <p className='text-gray-500'>Không tìm thấy.</p>
            )}
            <DialogFooter>
                <Button variant='outline' onClick={onClose}>Close</Button>

            </DialogFooter>
        </DialogContent>
        
    </Dialog>
  );
};

const AdminOrdersRefundsPage = () => {
    const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
    const [openReview, setOpenReview] = useState(false);
    const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [activeTab, setActiveTab] = useState<RefundStatus | 'ALL'>('ALL');
    const [page, setPage] = useState(1);
    const [previewId, setPreviewId] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState('id_asc');
    const router = useRouter();
    const [filters, setFilters] = useState({
        query: '',
        status: null as string | null,
      });
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [refundsState, setRefundsState] = useState(() => refundsList.map(c => ({ ...c })));
    const filteredRefunds = refundsState.filter(refund => {
        const matchesQuery = refund.customer.toLowerCase().includes(filters.query.toLowerCase());
        const matchesStatus = filters.status ? refund.status === filters.status : true;
        const matchesTab = activeTab === 'ALL' ? true : refund.status === activeTab;
        return matchesQuery && matchesStatus && matchesTab;
    });
    const sortedRefunds = [...filteredRefunds].sort((a, b) => {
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
            return dir === 'asc' ? av.getTime() - bv.getTime() : bv.getTime() - av.getTime();
        }
        if (typeof av === 'boolean' && typeof bv === 'boolean') {
            return dir === 'asc' ? (av === bv ? 0 : av ? -1 : 1) : (av === bv ? 0 : av ? 1 : -1);
        }
        if (typeof av === 'string' && typeof bv === 'number') {
            return dir === 'asc' ? av.localeCompare(String(bv)) : String(bv).localeCompare(av);
        }
        if (typeof av === 'number' && typeof bv === 'string') {
            return dir === 'asc' ? String(av).localeCompare(bv) : bv.localeCompare(String(av));
        }

        // Fallback to string compare
        const aStr = String(av);
        const bStr = String(bv);
        return dir === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
    const isLoading = false;

    const handleRefundStatusChange = (refundId: string, newStatus: RefundStatus) => {
        setRefundsState(prev => prev.map(r => r.id === refundId ? { ...r, status: newStatus } : r));
    };
    const pagination = {
        total_pages: Math.max(1, Math.ceil(sortedRefunds.length / 20)),
    };

  return (
        <div className='container bg-white mx-auto mt-6 rounded-lg shadow px-4 py-6 '>
            <div className='p-2 mb-2 flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
                <h1 className='mb-2 text-2xl font-bold'>Refunds Management</h1>
                <div className='flex-shrink-0'>
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/">Home &gt;</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/admin">Sales &gt;</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/admin/sales/orders">
                                    Orders Management &gt;
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbItem>
                                <BreadcrumbPage className='text-primary font-semibold'>
                                    Refunds Management
                                </BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
            </div>
            
            <div className='w-full mt-2 p-2 mb-2'>
                <div className='flex justify-between items-center'>
                    <div className='relative w-full max-w-md'>
                        <Search className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                        <Input
                            type='text'
                            placeholder='Search refunds...'
                            value={filters.query}
                            onChange={(e) =>
                                setFilters(f => ({ ...f, query: e.target.value }))
                            }
                            className='w-full py-2 px-3 pl-10'
                        />
                    </div>
                    <div className='flex items-end gap-2 ml-4'>
                        <Button className='ml-4' onClick={() => setFilters(f => ({ ...f, status: 'PENDING' }))}>
                            Approve Selected
                        </Button>
                        <Button variant='outline' className='ml-2' onClick={() => setFilters(f => ({ ...f, status: 'REJECTED' }))}>
                            Reject Selected
                        </Button>
                    </div>
            
                                    {/* <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant='ghost' size='icon' aria-label='Filter categories' className='py-2 px-2 rounded-md ml-2 hover:ring-[#ff786cff] hover:text-white transition-colors'>
                                                <FilterIcon className='h-4 w-4 text-gray-600 ' />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align='end' className='w-48' onClick={(e) => e.stopPropagation()}>
                                            <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'active' }))} className='cursor-pointer'>
                                                Applied Categories
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'inactive' }))} className='cursor-pointer'>
                                                Inactive Categories
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: null }))} className='cursor-pointer'>
                                                Clear Filter
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu> */}
                                    {/* onClick={() => router.push('/admin/sales/products/categories/add')} */}
                                    
                </div>
            </div>

        {/* Status tabs */}
        <div className='mb-6 flex flex-wrap gap-2'>
                {STATUS_TABS.map((tab) => (
                <button
                    key={tab.value}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    activeTab === tab.value
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    onClick={() => {
                    setActiveTab(tab.value);
                    setPage(1);
                    }}
                >
                    {tab.label}
                </button>
                ))}
            </div>
            

        {/* Table */}
            {isLoading ? (
                <div className='flex justify-center py-12'>
                <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
                </div>
            ) : orderList.length === 0 ? (
                <div className='py-12 text-center'>
                <Package className='mx-auto mb-3 h-12 w-12 text-gray-300' />
                <p className='text-gray-500'>Không có yêu cầu nào.</p>
                </div>
            ) : (
                <div className='overflow-x-auto'>
                
                <Table>
                    <TableHeader>
                            <TableRow>
                                <TableHead>
                                <Checkbox
                                    checked={
                                        filteredRefunds.length > 0 &&
                                        filteredRefunds.every(r => selectedIds.includes(r.id))
                                    }
                                    onCheckedChange={(checked) =>
                                        setSelectedIds(
                                            checked === true
                                                ? filteredRefunds.map(r => r.id)
                                                : []
                                        )
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </TableHead>
                            {columns.map((col) => (
                                <TableHead
                                    key={col.key}
                                    className="cursor-pointer text-wrap"
                                    onClick={() =>
                                    setSortBy((prev) =>
                                        prev === `${col.key}_asc`
                                        ? `${col.key}_desc`
                                        : `${col.key}_asc`
                                    )
                                    }
                                >
                                    <div className="flex items-center gap-1">
                                    {col.label}
                                    <ArrowUpDown className="h-3 w-3" />
                                    </div>
                                </TableHead>
                            ))}
                    
                            <TableHead>Actions</TableHead>
                            </TableRow>
                            
                    
                    </TableHeader>
                    
                    <TableBody>
                        {sortedRefunds.map((refund) => (
                            <TableRow key={refund.id} className='hover:bg-gray-50 cursor-pointer' onClick={() => setPreviewId(refund.id)}>
                                <TableCell>
                                    <Checkbox
                                        checked={selectedIds.includes(refund.id)}
                                        onCheckedChange={(checked) => {
                                            setSelectedIds((prev) =>
                                                checked === true
                                                    ? [...prev, refund.id]
                                                    : prev.filter(id => id !== refund.id)
                                            );
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </TableCell>
                                <TableCell>{refund.id}</TableCell>
                                <TableCell>{refund.customer}</TableCell>
                                <TableCell>{refund.orderId}</TableCell>
                                <TableCell>{refund.date}</TableCell>
                                <TableCell>
                                    {refund.items && refund.items.length > 0 ? (
                                        <div className="flex flex-col gap-1">
                                            {(() => {
                                            const names = refund.items.map(v => v.name)

                                            return names.map((name, index) => {
                                                if (index > 0) return null // chỉ hiện variant đầu tiên

                                                const extraCount = names.length - 1

                                                return (
                                                <div key={name} className="flex items-center gap-2">
                                                    <span className="text-sm font-medium">{name}</span>

                                                    {extraCount > 0 && (
                                                    <span className="text-sm text-gray-500">
                                                        +{extraCount}
                                                    </span>
                                                    )}
                                                </div>
                                                )
                                            })
                                            })()}
                                        </div>
                                        ) : (<span className='text-sm text-gray-500'>N/A</span>)}
                                </TableCell>
                                <TableCell>{refund.amount.toLocaleString('vi-VN')}₫</TableCell>
                                <TableCell>{refund.method}</TableCell>
                                <TableCell>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-xl text-xs font-medium ${STATUS_COLORS[refund.status]}`}>
                                        {NEXT_STATUS_LABEL[refund.status as RefundStatus] || refund.status}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <Button variant='ghost' size='icon' onClick={(e) => {
                                        e.stopPropagation();
                                        setPreviewId(refund.id);
                                    }}>
                                        <Eye className='h-4 w-4' />
                                    </Button>
                                    

                                </TableCell>
                            </TableRow>
                            
                        ))}
                    </TableBody>
                </Table>
                </div>
            )}
            
        {/* Pagination */}
            {pagination && pagination.total_pages > 1 && (
                <div className='mt-4 flex justify-center gap-2'>
                <Button
                    variant='outline'
                    size='sm'
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                >
                    Trước
                </Button>
                <span className='flex items-center text-sm text-gray-500'>
                    {page} / {pagination.total_pages}
                </span>
                <Button
                    variant='outline'
                    size='sm'
                    disabled={page >= pagination.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                >
                    Sau
                </Button>
                </div>
            )}

        {/* Preview Dialog */}
            {previewId && (
                <RefundPreview
                id={previewId}
                refundProp={refundsState.find(r => r.id === previewId)}
                open={!!previewId}
                onClose={() => setPreviewId(null)}
                onUpdateRefundStatus={handleRefundStatusChange}
                />
            )}
        </div>
    );
};

export default AdminOrdersRefundsPage;
