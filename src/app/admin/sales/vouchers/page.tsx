'use client';

import Image from 'next/image';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowUpDown, Check, Mail, X, MoreVertical, Eye, Star, FilterIcon, Search, Plus, Edit2Icon, Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { fetchPromotions, createPromotion, updatePromotion, deletePromotion } from '@/features/product/services/promotion.service';
import type { Promotion } from '@/features/product/types/promotion.types';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";



const VoucherManagementPage = () => {
    const columns = [
        { key: 'couponCode', label: 'Voucher Code' },
        { key: 'description', label: 'Description' },
        { key: 'discountType', label: 'Type' },
        { key: 'discountValue', label: 'Discount Value' },
        { key: 'startDate', label: 'Valid From' },
        { key: 'endDate', label: 'Valid To' },
        { key: 'isActive', label: 'Status' },
    ]
    const [sortBy, setSortBy] = useState('id_asc');
    const [code, setCode] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('percentage');
    const [discountValue, setDiscountValue] = useState(0);
    const [amount, setAmount] = useState(0);
    const [validFrom, setValidFrom] = useState('');
    const [validTo, setValidTo] = useState('');

    const [filters, setFilters] = useState({
        query: '',
        status: null as string | null,
    });
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const router = useRouter();
    const [showVoucherInfo, setShowVoucherInfo] = useState(false);
    const filteredVouchers = useMemo(() => {
        return promotions.filter(promo => {
            const matchesQuery = (promo.couponCode ?? '').toLowerCase().includes(filters.query.toLowerCase())
                || promo.name.toLowerCase().includes(filters.query.toLowerCase());
            if (!filters.status) return matchesQuery;
            const now = new Date();
            const end = new Date(promo.endDate);
            if (filters.status === 'active') return matchesQuery && promo.isActive === true && end > now;
            if (filters.status === 'inactive') return matchesQuery && promo.isActive === false;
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
        if (typeof av === 'string' && bv instanceof Date) {
            return dir === 'asc' ? av.localeCompare(bv.toISOString()) : bv.toISOString().localeCompare(av);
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
    const [name, setName] = useState('');
    // const [slug, setSlug] = useState('');
    // const generatedSlug = useMemo(() => {
    // return name
    //     .toLowerCase()
    //     .trim()
    //     .replace(/\s+/g, '-')
    // }, [name])
    const generatedCode = useMemo(() => {
        return `VC${Date.now().toString().slice(-6)}`
    }, []);
    const [selectedVoucher, setSelectedVoucher] = useState<string | null>(null);
    const selectedVoucherObj = selectedVoucher != null ? promotions.find(v => v.promotionId === selectedVoucher) ?? null : null;
    const [userSlide, setUserSlide] = useState(0);
    const [usageSlide, setUsageSlide] = useState(0);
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
        const payload: Partial<Promotion> = {
            name: name || (autoGenerate ? generatedCode : code),
            couponCode: autoGenerate ? generatedCode : code,
            description,
            discountType: type === 'fixed' ? 'fixed_amount' : type,
            discountValue: amount,
            minOrderAmount: minOrder,
            startDate: validFrom,
            endDate: validTo,
            isActive: status === 'active',
            targetType: 'order',
        };
        try {
            if (selectedVoucher) {
                await updatePromotion(selectedVoucher, payload);
                toast.success('Voucher updated');
            } else {
                await createPromotion(payload);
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
        <div className='bg-white mt-6 flex flex-col gap-6 px-2 py-4 rounded-lg shadow'>
            <div className='w-full'>
                <div className='flex items-center justify-between w-full pr-4'>
                    <div className='whitespace-nowrap'>
                        <h1 className='text-2xl font-bold p-4'>
                            Vouchers Management
                        </h1>
                        <p className='text-gray-600 ml-4'>
                            This is where you can manage product vouchers.
                        </p>
                    </div>

                    <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                        <BreadcrumbLink href="/">Home &gt;</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Sales &gt;</BreadcrumbLink>
                        </BreadcrumbItem>
                        {/* <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/sales/products">
                            Products &gt;
                        </BreadcrumbLink>
                        </BreadcrumbItem> */}
                        <BreadcrumbItem>
                        <BreadcrumbPage className='text-primary font-semibold'>
                            Vouchers Management
                        </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                    </Breadcrumb>
                </div>
                <div className='w-full mt-4 p-4'>
                    <div className='flex justify-start items-center'>
                        <div className='relative w-full max-w-md'>
                            <Search className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                            <Input
                            type='text'
                            placeholder='Search vouchers...'
                            value={filters.query}
                            onChange={(e) =>
                                setFilters(f => ({ ...f, query: e.target.value }))
                            }
                            className='w-full border rounded-md py-2 px-3 pl-10'
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant='ghost' size='icon' aria-label='Filter vouchers' className='py-2 px-2 rounded-md ml-2 hover:ring-[#ff786cff] hover:text-white transition-colors'>
                                    <FilterIcon className='h-4 w-4 text-gray-600 ' />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end' className='w-48' onClick={(e) => e.stopPropagation()}>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'active' }))} className='cursor-pointer'>
                                    Applied Vouchers
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'inactive' }))} className='cursor-pointer'>
                                    Inactive Vouchers
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: null }))} className='cursor-pointer'>
                                    Clear Filter
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <div className='ml-auto'>
                            <Button variant='outline' className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
                                    onClick={() => {
                                        setSelectedIds([]);
                                        setSelectedVoucher(null);
                                        setAutoGenerate(true);
                                        setIsAddEditDialogOpen(true);
                                    }}
                            >
                                <Plus className='h-4 w-4 mr-1' />
                                Add Voucher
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
                                        filteredVouchers.every(v => selectedIds.includes(v.promotionId))
                                    }
                                    onCheckedChange={(checked) =>
                                        setSelectedIds(
                                            checked ? filteredVouchers.map(v => v.promotionId) : []
                                        )
                                    }
                                    className='cursor-pointer'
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
                                    <ArrowUpDown className='h-3 w-3' />
                                    </div>
                                </TableHead>
                            ))}
                            <TableHead>Actions</TableHead>

                        </TableRow>
                            
                    </TableHeader>
                    <TableBody>
                        {sortedVouchers.map(voucher => (
                            <TableRow key={voucher.promotionId} className={selectedIds.includes(voucher.promotionId) ? 'bg-gray-100' : ''}>
                                <TableCell className='w-10'>
                                    <Checkbox
                                        checked={selectedIds.includes(voucher.promotionId)}
                                        onCheckedChange={(checked) =>
                                            setSelectedIds(ids =>
                                                checked
                                                    ? [...ids, voucher.promotionId]
                                                    : ids.filter(id => id !== voucher.promotionId)
                                            )
                                        }
                                        className='cursor-pointer'
                                    />
                                </TableCell>
                                <TableCell>{voucher.couponCode ?? '—'}</TableCell>
                                <TableCell>{voucher.description ?? '—'}</TableCell>
                                <TableCell>{voucher.discountType === 'percentage' ? 'Percentage (%)' : 'Fixed Amount (₫)'}</TableCell>
                                <TableCell>{voucher.discountType === 'percentage' ? `${voucher.discountValue}%` : `${voucher.discountValue.toLocaleString('vi-VN')}₫`}</TableCell>
                                <TableCell>{voucher.startDate ? new Date(voucher.startDate).toLocaleDateString() : '—'}</TableCell>
                                <TableCell>{voucher.endDate ? new Date(voucher.endDate).toLocaleDateString() : '—'}</TableCell>
                                <TableCell>
                                    {(() => {
                                        const now = new Date();
                                        const end = new Date(voucher.endDate);
                                        const statusLabel = !voucher.isActive ? 'inactive' : end < now ? 'expired' : 'active';
                                        return (
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                statusLabel === 'active' ? 'bg-green-100 text-green-800' :
                                                statusLabel === 'inactive' ? 'bg-gray-100 text-gray-800' :
                                                'bg-red-100 text-red-800'
                                            }`}>
                                                {statusLabel.charAt(0).toUpperCase() + statusLabel.slice(1)}
                                            </span>
                                        );
                                    })()}
                                </TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant='ghost' size='icon' aria-label='Actions'>
                                                <MoreVertical className='h-4 w-4 text-gray-600' />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align='end' className='w-40'>
                                            <DropdownMenuItem onClick={
                                                (e) => {
                                                    e.stopPropagation();
                                                    setSelectedIds([voucher.promotionId]);
                                                    setSelectedVoucher(voucher.promotionId);
                                                    setShowVoucherInfo(true);
                                                }
                                            } className='cursor-pointer'>
                                                <Eye className='h-4 w-4 mr-2' />
                                                View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedVoucher(voucher.promotionId);
                                                setCode(voucher.couponCode ?? '');
                                                setDescription(voucher.description ?? '');
                                                setType(voucher.discountType === 'fixed_amount' ? 'fixed' : voucher.discountType);
                                                setAmount(voucher.discountValue);
                                                setMinOrder(voucher.minOrderAmount ?? 0);
                                                setValidFrom(voucher.startDate?.slice(0, 10) ?? '');
                                                setValidTo(voucher.endDate?.slice(0, 10) ?? '');
                                                setStatus(voucher.isActive ? 'active' : 'inactive');
                                                setAutoGenerate(false);
                                                setIsAddEditDialogOpen(true);
                                            }} className='cursor-pointer'>
                                                <Edit2Icon className='h-4 w-4 mr-2' />
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDeleteVoucher(voucher.promotionId); }} className='cursor-pointer text-red-600'>
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
            <DialogContent className="w-[50vw] max-w-[900px] max-h-[90vh] overflow-y-auto">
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

                <div className="grid gap-4 py-4">
                {/* Code + Type */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Voucher Code</label>
                    <div className="flex items-center gap-3">
                        <Input
                        value={autoGenerate ? generatedCode : code}
                        onChange={(e) => setCode(e.target.value)}
                        disabled={autoGenerate}
                        placeholder="Enter voucher code"
                        className={autoGenerate ? 'bg-gray-100 cursor-not-allowed' : ''}
                        />

                        <button
                        type="button"
                        onClick={() => {
                            setAutoGenerate((prev) => {
                            const next = !prev
                            if (!next) setCode(generatedCode)
                            return next
                            })
                        }}
                        className={`w-12 h-6 flex items-center rounded-full p-1 ${
                            autoGenerate ? 'bg-primary' : 'bg-gray-300'
                        }`}
                        >
                        <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${
                            autoGenerate ? 'translate-x-3' : 'translate-x-0'
                            }`}
                        />
                        </button>
                    </div>
                    <p className="text-xs text-gray-500">
                        Toggle to auto-generate voucher code
                    </p>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium">Minimum Order</label>
                        <Input
                            type="number"
                            value={minOrder}
                            onChange={(e) => setMinOrder(Number(e.target.value))}
                            placeholder="Enter minimum order value"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium">Type</label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="percentage">Percentage (%)</SelectItem>
                            <SelectItem value="fixed">Fixed Amount (₫)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    
                </div>

                {/* Discount + Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Discount Value</label>
                    <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        placeholder="Enter discount value"
                        className="h-9"
                    />
                    </div>

                    <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className='border rounded-md h-9 px-3 shadow-xs'>
                            <SelectValue placeholder='Select status' />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value='active'>Active</SelectItem>
                            <SelectItem value='inactive'>Inactive</SelectItem>
                            <SelectItem value='expired'>Expired</SelectItem>
                        </SelectContent>
                    </Select>
                    </div>
                </div>

                {/* Valid date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Valid From</label>
                    <Input
                        type="date"
                        value={validFrom}
                        onChange={(e) => setValidFrom(e.target.value)}
                    />
                    </div>

                    <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Valid To</label>
                    <Input
                        type="date"
                        value={validTo}
                        onChange={(e) => setValidTo(e.target.value)}
                    />
                    </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Description</label>
                    <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border rounded-md py-2 px-3"
                    rows={4}
                    placeholder="Enter voucher description"
                    />
                </div>
                </div>

                <DialogFooter>
                <Button
                    variant="outline"
                    onClick={() => setIsAddEditDialogOpen(false)}
                >
                    Cancel
                </Button>
                <Button className="bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80" onClick={handleSaveVoucher}>
                    {selectedVoucher ? 'Save Changes' : 'Add Voucher'}
                </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        <Dialog
            open={showVoucherInfo}
            onOpenChange={(open) => {
                setShowVoucherInfo(open);
                if (!open) {
                    setSelectedVoucher(null);
                }
            }}
        >
            <DialogContent className="w-[50vw] max-w-[900px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                <DialogTitle>
                    {selectedVoucherObj?.couponCode || selectedVoucherObj?.name || 'Voucher Information'}
                </DialogTitle>
                <DialogDescription>
                    View voucher details, discount type, validity period, and status.
                </DialogDescription>
                </DialogHeader>

                <div className="mt-4 grid grid-cols-12 gap-y-4 gap-x-4 border-b pb-4 mb-4">
                    <div className="col-span-3 font-medium text-gray-600">Voucher Code:</div>
                    <div className="col-span-9">{selectedVoucherObj?.couponCode || 'N/A'}</div>

                    <div className="col-span-3 font-medium text-gray-600">Name:</div>
                    <div className="col-span-9">{selectedVoucherObj?.name || 'N/A'}</div>

                    <div className="col-span-3 font-medium text-gray-600">Description:</div>
                    <div className="col-span-9">{selectedVoucherObj?.description || 'No description'}</div>

                    <div className="col-span-3 font-medium text-gray-600">Type:</div>
                    <div className="col-span-9 capitalize">
                        {selectedVoucherObj?.discountType === 'percentage' ? 'Percentage (%)' : 'Fixed Amount (₫)'}
                    </div>

                    <div className="col-span-3 font-medium text-gray-600">Discount:</div>
                    <div className="col-span-9">
                        {selectedVoucherObj?.discountType === 'percentage'
                        ? `${selectedVoucherObj?.discountValue}%`
                        : `${selectedVoucherObj?.discountValue?.toLocaleString('vi-VN')}₫`}
                    </div>

                    <div className="col-span-3 font-medium text-gray-600">Validity:</div>
                    <div className="col-span-9">
                        {selectedVoucherObj?.startDate ? new Date(selectedVoucherObj.startDate).toLocaleDateString() : '—'}
                        {' to '}
                        {selectedVoucherObj?.endDate ? new Date(selectedVoucherObj.endDate).toLocaleDateString() : '—'}
                    </div>

                    <div className="col-span-3 font-medium text-gray-600">Status:</div>
                    <div className="col-span-9">
                        {(() => {
                            if (!selectedVoucherObj) return null;
                            const now = new Date();
                            const end = new Date(selectedVoucherObj.endDate);
                            const statusLabel = !selectedVoucherObj.isActive ? 'inactive' : end < now ? 'expired' : 'active';
                            return (
                                <span className={`px-2 py-1 rounded-full text-xs ${
                                    statusLabel === 'active' ? 'bg-green-100 text-green-700' :
                                    statusLabel === 'expired' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>{statusLabel}</span>
                            );
                        })()}
                    </div>
                    <div className="col-span-3 font-medium text-gray-600">Minimum Order:</div>
                    <div className="col-span-9">
                        {selectedVoucherObj?.minOrderAmount != null
                            ? `${selectedVoucherObj.minOrderAmount.toLocaleString('vi-VN')}₫`
                            : 'N/A'}
                    </div>
                    {selectedVoucherObj?.maxDiscountAmount != null && (
                        <>
                            <div className="col-span-3 font-medium text-gray-600">Max Discount:</div>
                            <div className="col-span-9">{selectedVoucherObj.maxDiscountAmount.toLocaleString('vi-VN')}₫</div>
                        </>
                    )}
                    {selectedVoucherObj?.usageLimit != null && (
                        <>
                            <div className="col-span-3 font-medium text-gray-600">Usage Limit:</div>
                            <div className="col-span-9">{selectedVoucherObj.usageLimit}</div>
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setShowVoucherInfo(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
            

        </div>
    );

};

export default VoucherManagementPage;

                    <div className="col-span-3 font-medium text-gray-600">Type:</div>
                    <div className="col-span-9 capitalize">{selectedVoucherObj?.type}</div>

                    <div className="col-span-3 font-medium text-gray-600">Discount:</div>
                    <div className="col-span-9">
                        {selectedVoucherObj?.type === 'percentage'
                        ? `${selectedVoucherObj?.discountValue}%`
                        : `${selectedVoucherObj?.discountValue?.toLocaleString('vi-VN')}₫`}
                    </div>

                    <div className="col-span-3 font-medium text-gray-600">Validity:</div>
                    <div className="col-span-9">{selectedVoucherObj?.validFrom} to {selectedVoucherObj?.validTo}</div>

                    <div className="col-span-3 font-medium text-gray-600">Status:</div>
                    <div className="col-span-9">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                        selectedVoucherObj?.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                        {selectedVoucherObj?.status}
                        </span>
                    </div>
                    <div className="col-span-3 font-medium text-gray-600">Minimum Order:</div>
                    <div className="col-span-9">
                        {selectedVoucherObj?.minOrder !== null && selectedVoucherObj?.minOrder !== undefined
                            ? `${selectedVoucherObj?.minOrder?.toLocaleString('vi-VN')}₫`
                            : 'N/A'}
                    </div>
                </div>
                <div className="mb-4 border-b pb-4">
                    <h2 className="text-lg font-semibold mb-2">Usage History</h2>
                    {selectedVoucherObj?.usageHistory && selectedVoucherObj.usageHistory.length > 0 ? (
                        (() => {
                            const history = selectedVoucherObj.usageHistory;
                            const pageSize = 5;
                            const hasSlider = history.length > pageSize;
                            const totalSlides = Math.max(1, Math.ceil(history.length / pageSize));
                            const safeSlide = Math.min(usageSlide, totalSlides - 1);
                            const start = hasSlider ? safeSlide * pageSize : 0;
                            const visibleHistory = hasSlider
                                ? history.slice(start, start + pageSize)
                                : history;

                            return (
                                <div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>User</TableHead>
                                                <TableHead>Order ID</TableHead>
                                                <TableHead>Redemption Date</TableHead>
                                                <TableHead>Discount Given</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {visibleHistory.map((entry, index) => (
                                                <TableRow key={`${entry.orderId}-${index}`}>
                                                    <TableCell>{entry.user}</TableCell>
                                                    <TableCell>{entry.orderId}</TableCell>
                                                    <TableCell>{new Date(entry.date).toLocaleString()}</TableCell>
                                                    <TableCell>
                                                        {selectedVoucherObj?.type?.toLowerCase() === 'percentage'
                                                            ? `${selectedVoucherObj?.discountValue ?? 0}%`
                                                            : `${selectedVoucherObj?.discountValue?.toLocaleString('vi-VN') ?? '0'}₫`}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    {hasSlider && (
                                        <div className="mt-4 flex items-center justify-end gap-2">
                                            <Button
                                                variant="link"
                                                size="sm"
                                                disabled={safeSlide === 0}
                                                onClick={() => setUsageSlide((prev) => Math.max(0, prev - 1))}
                                            >
                                                Previous
                                            </Button>
                                            <span className="text-sm text-gray-500">
                                                {safeSlide + 1} / {totalSlides}
                                            </span>
                                            <Button
                                                variant="link"
                                                size="sm"
                                                disabled={safeSlide >= totalSlides - 1}
                                                onClick={() => setUsageSlide((prev) => Math.min(totalSlides - 1, prev + 1))}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            );
                        })()
                    ) : (
                        <p className="text-gray-500">No usage history available for this voucher.</p>
                    )}
                </div>
                <div className="mb-4 border-b pb-4">
                    <h2 className="text-lg font-semibold mb-2">Users Who Used It</h2>
                    {selectedVoucherObj?.userUsed && selectedVoucherObj.userUsed.length > 0 ? (
                        (() => {
                            const users = selectedVoucherObj.userUsed;
                            const pageSize = 3;
                            const hasSlider = users.length > pageSize;
                            const totalSlides = Math.max(1, Math.ceil(users.length / pageSize));
                            const safeSlide = Math.min(userSlide, totalSlides - 1);
                            const start = hasSlider ? safeSlide * pageSize : 0;
                            const visibleUsers = hasSlider
                                ? users.slice(start, start + pageSize)
                                : users;

                            return (
                                <div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {visibleUsers.map((user, index) => (
                                            <div key={`${user.email}-${index}`} className="flex items-center space-x-3">
                                                <Image
                                                    src={user.img || '/placeholder-product.png'}
                                                    alt={user.name}
                                                    width={40}
                                                    height={40}
                                                    className="w-10 h-10 rounded-full"
                                                    unoptimized
                                                />
                                                <div>
                                                    <p className="font-medium">{user.name}</p>
                                                    <p className="text-sm text-gray-500">{user.email}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {hasSlider && (
                                        <div className="mt-4 flex items-center justify-end gap-2">
                                            <Button
                                                variant="link"
                                                size="sm"
                                                disabled={safeSlide === 0}
                                                onClick={() => setUserSlide((prev) => Math.max(0, prev - 1))}
                                            >
                                                Previous
                                            </Button>
                                            <span className="text-sm text-gray-500">
                                                {safeSlide + 1} / {totalSlides}
                                            </span>
                                            <Button
                                                variant="link"
                                                size="sm"
                                                disabled={safeSlide >= totalSlides - 1}
                                                onClick={() => setUserSlide((prev) => Math.min(totalSlides - 1, prev + 1))}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            );
                        })()
                    ) : (
                        <p className="text-gray-500">No users have used this voucher.</p>
                    )}

                </div>
                {/* <div className="mb-4 border-b pb-4">
                    <h2 className="text-lg font-semibold mb-2">Analytics</h2>
                    {selectedVoucherObj?.analytics ? (
                        <div className="space-y-2">
                            <p>Total Redemptions: {selectedVoucherObj.analytics.totalRedemptions}</p>
                            <p>Total Discount Given: {selectedVoucherObj.analytics.totalDiscountGiven.toLocaleString('vi-VN')}₫</p>
                            <p>Redemption Trends:</p>
                            {selectedVoucherObj?.analytics?.redemptionTrends && selectedVoucherObj.analytics.redemptionTrends.length > 0 ? (
                                <div className="space-y-1">
                                    {selectedVoucherObj.analytics.redemptionTrends.map((trend, index) => (
                                        <p key={index}>{new Date(trend.date).toLocaleDateString()}: {trend.count} redemptions</p>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500">No redemption trends data available for this voucher.</p>
                            )}
                        </div>
                    ) : (
                        <p className="text-gray-500">No analytics data available for this voucher.</p>
                    )}
                </div> */}
                <div className="mb-4 border-b pb-5">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        Analytics
                    </h2>

                    {selectedVoucherObj?.analytics ? (
                        <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg bg-gray-50 p-3 border">
                            <p className="text-xs text-gray-500">Redemptions</p>
                            <p className="text-xl font-bold text-[#ff786cff]">
                                {selectedVoucherObj.analytics.totalRedemptions}
                            </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3 border">
                            <p className="text-xs text-gray-500">Discount</p>
                            <p className="text-xl font-bold text-green-600">
                                {selectedVoucherObj.analytics.totalDiscountGiven.toLocaleString('vi-VN')}₫
                            </p>
                            </div>
                        </div>

                        <div className="border-t pt-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">Recent Trends</p>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                            {selectedVoucherObj.analytics.redemptionTrends?.map((trend, index) => (
                                <div
                                key={index}
                                className="flex justify-between text-sm bg-gray-50 rounded-md px-3 py-2"
                                >
                                <span>{new Date(trend.date).toLocaleDateString()}</span>
                                <span className="font-medium text-[#ff786cff]">
                                    {trend.count}
                                </span>
                                </div>
                            ))}
                            </div>
                        </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">No analytics data.</p>
                    )}
                    </div>
                <div className="mb-4 border-b pb-4">
                    <h2 className="text-lg font-semibold mb-2">Attached Terms & Conditions</h2>
                    {selectedVoucherObj?.attachedTerms && selectedVoucherObj.attachedTerms.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1">
                            {selectedVoucherObj.attachedTerms.map((term, index) => (
                                <li key={index}>{term}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No terms and conditions attached to this voucher.</p>
                    )}
                </div>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold mb-2">Audit Trail</h2>
                    {selectedVoucherObj?.auditTrail && selectedVoucherObj.auditTrail.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>User</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {selectedVoucherObj.auditTrail.map((entry, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{entry.action}</TableCell>
                                        <TableCell>{new Date(entry.date).toLocaleString()}</TableCell>
                                        <TableCell>{entry.user}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-gray-500">No audit trail available for this voucher.</p>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="destructive" onClick={() => {
                        // Implement revoke logic here
                        setShowVoucherInfo(false);
                    }}>
                        <Lock className='h-4 w-4 mr-2' />
                        Revoke Voucher
                    </Button>
                <Button variant="outline" onClick={() => setShowVoucherInfo(false)}>
                    <Mail className='h-4 w-4' />
                    Resend Voucher
                </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
            

        </div>
    );

};

export default VoucherManagementPage;