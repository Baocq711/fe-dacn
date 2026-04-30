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
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowUpDown, Check, CircleHelp, X, MoreVertical, Eye, Star, FilterIcon, Search, Plus, Edit2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import brandList from "@/lib/mockData/mockBrand";



const BrandManagementPage = () => {
    const columns = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'logo', label: 'Logo' },
        { key: 'contactEmail', label: 'Contact Email' },
        { key: 'productsCount', label: 'Products Count' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
        { key: 'dateModified', label: 'Date Modified' },
    ]
    const [sortBy, setSortBy] = useState('id_asc');

    const [filters, setFilters] = useState({
        query: '',
        status: null as string | null,
    });
    const router = useRouter();
    const [showBrandInfo, setShowBrandInfo] = useState(false);
    const filteredBrands = useMemo(() => {
        return brandList.filter(brand => {
            const matchesQuery = brand.name.toLowerCase().includes(filters.query.toLowerCase());
            const matchesStatus = filters.status ? brand.status === filters.status : true;
            return matchesQuery && matchesStatus;
        });
    }, [filters]);
    const sortedBrands = [...filteredBrands].sort((a, b) => {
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
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
    const [autoGenerate, setAutoGenerate] = useState(true);
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const generatedSlug = useMemo(() => {
    return name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
    }, [name])
    const [selectedBrand, setSelectedBrand] = useState<number | null>(null);
    const [brandState, setBrandState] = useState(() => brandList.map(b => ({ ...b })));
    const selectedBrandObj = selectedBrand != null ? brandState.find(c => c.id === selectedBrand) ?? null : null;

    return (
        <div className='bg-white mt-6 flex flex-col gap-6 px-2 py-4 rounded-lg shadow'>
            <div className='w-full'>
                <div className='flex items-center justify-between w-full pr-4'>
                    <div className='whitespace-nowrap'>
                        <h1 className='text-2xl font-bold p-4'>
                            Brands Management
                        </h1>
                        <p className='text-gray-600 ml-4'>
                            This is where you can manage product brands.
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
                        <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/sales/products">
                            Products &gt;
                        </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                        <BreadcrumbPage className='text-primary font-semibold'>
                            Brands Management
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
                                placeholder='Search brands...'
                                value={filters.query}
                                onChange={(e) =>
                                    setFilters(f => ({ ...f, query: e.target.value }))
                                }
                                className='w-full py-2 px-3 pl-10'
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant='ghost' size='icon' aria-label='Filter brands' className='py-2 px-2 rounded-md ml-2 hover:ring-[#ff786cff] hover:text-white transition-colors'>
                                    <FilterIcon className='h-4 w-4 text-gray-600 ' />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end' className='w-48' onClick={(e) => e.stopPropagation()}>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'active' }))} className='cursor-pointer'>
                                    Applied Brands
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: 'inactive' }))} className='cursor-pointer'>
                                    Inactive Brands
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilters(f => ({ ...f, status: null }))} className='cursor-pointer'>
                                    Clear Filter
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <div className='ml-auto'>
                            <Button variant='outline' className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
                                    onClick={() => {
                                        setIsAddEditDialogOpen(true);
                                    }}
                            >
                                <Plus className='h-4 w-4 mr-1' />
                                Add Brand
                            </Button>
                            <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
                                <DialogContent className="w-[50vw] max-w-[1400px] max-h-[90vh]">
                                    <DialogHeader>
                                        <DialogTitle>Add New Brand</DialogTitle>
                                        <DialogDescription>
                                            Fill in the details to add a new brand.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className='grid gap-4 py-4'>
                                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                            <div className='flex flex-col gap-2'>
                                                <label htmlFor='brand-name' className='text-sm font-medium'>Brand Name</label>
                                                <Input id='brand-name' placeholder='Enter brand name' onChange={(e) => setName(e.target.value)} />
                                            </div>
                                            <div className='flex flex-col gap-2'>
                                                <label htmlFor='brand-email' className='text-sm font-medium'>Contact Email</label>
                                                <Input id='brand-email' placeholder='Enter contact email' />
                                            </div>
                                        </div>
                                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                            <div className='flex flex-col gap-2'>
                                                <label htmlFor='brand-logo' className='text-sm font-medium'>Logo URL</label>
                                                <Input id='brand-logo' placeholder='Enter logo URL' />
                                            </div>
                                            <div className='flex flex-col gap-2'>
                                                <label htmlFor='brand-slug' className='flex items-center gap-2 text-sm font-medium'>Slug
                                                    <button
                                                        type='button'
                                                        onClick={() => setShowBrandInfo(prev => !prev)}
                                                        >
                                                        <CircleHelp className='ml-1 h-[13px] w-[13px] text-[#ff786cff]' />
                                                </button>
                                                </label>
                                                <div className='flex items-center gap-3'>
                                                    <Input
                                                        type='text'
                                                        value={autoGenerate ? generatedSlug : slug}
                                                        onChange={(e) => setSlug(e.target.value)}
                                                        disabled={autoGenerate}
                                                        className={`flex-1 py-2 px-3 focus-visible:ring-[#ff786cff] ${autoGenerate ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                                                    />
                                                        
                                                    {showBrandInfo && (
                                                        <div className="mt-2 rounded-md bg-[#ff786cff]/20 px-3 py-2 text-xs text-orange-700">
                                                            <strong>Auto-generate</strong> is enabled, the slug will be automatically created based on the brand name and cannot be edited manually.
                                                        </div>
                                                    )}
                                                    <div className='ml-auto flex items-center gap-2'>
                                                            <p className='text-sm text-gray-600'>Auto generate</p>
                                                            <button
                                                                type='button'
                                                                onClick={() => {
                                                                    setAutoGenerate(prev => {
                                                                        const next = !prev;
                                                                        if (!next) {
                                                                            // turning auto-generate OFF: seed editable slug with generated value
                                                                            setSlug(generatedSlug);
                                                                        }
                                                                        return next;
                                                                    })
                                                                }}
                                                                className={`w-12 h-6 flex items-center rounded-full p-1 ${autoGenerate ? 'bg-primary' : 'bg-gray-300'}`}
                                                            >
                                                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${autoGenerate ? 'translate-x-5' : 'translate-x-0'}`} />
                                                                    
                                                            </button>
                                                    </div>

                                                </div>
                                                
                                            </div>
                                        </div>
                                        <div>
                                            <label htmlFor='brand-description' className='text-sm font-medium'>
                                                Description
                                            </label>
                                            <textarea
                                                className='w-full border rounded-md py-2 px-3'
                                                rows={4}
                                            />
                                        </div>
                                        <div className='flex flex-col gap-2'>
                                            <label htmlFor='brand-status' className='text-sm font-medium'>Status</label>
                                            <Select defaultValue='active'>
                                                <SelectTrigger id='brand-status'>
                                                    <SelectValue placeholder='Select status' />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value='active'>Active</SelectItem>
                                                    <SelectItem value='inactive'>Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button variant='outline' onClick={() => setIsAddEditDialogOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'>
                                            Add Brand
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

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
                                        filteredBrands.length > 0 &&
                                        filteredBrands.every(b => selectedIds.includes(b.id))
                                    }
                                    onCheckedChange={(checked) =>
                                        setSelectedIds(
                                            checked === true
                                                ? filteredBrands.map(b => b.id)
                                                : []
                                        )
                                    }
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
                                    <ArrowUpDown className='h-[10px] w-[10px]' />
                                    </div>
                                </TableHead>
                            ))}
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedBrands.map(brand => (
                            <TableRow key={brand.id} className={selectedIds.includes(brand.id) ? 'bg-gray-100' : ''}>
                                <TableCell className='w-10'>
                                    <Checkbox
                                        checked={selectedIds.includes(brand.id)}
                                        onCheckedChange={(checked) =>
                                            setSelectedIds(ids =>
                                                checked === true
                                                    ? [...ids, brand.id]
                                                    : ids.filter(id => id !== brand.id)
                                            )
                                        }
                                    />
                                </TableCell>
                                <TableCell>{brand.id}</TableCell>
                                <TableCell>
                                    <Image
                                        src={brand.logo || 'https://placehold.co/24x24'}
                                        alt={`${brand.name} logo`}
                                        width={24}
                                        height={24}
                                        className='h-6 w-6 object-contain'
                                        unoptimized
                                    />
                                </TableCell>
                                <TableCell>{brand.name}</TableCell>
                                <TableCell>{brand.contactEmail}</TableCell>
                                <TableCell>{brand.productsCount}</TableCell>
                                <TableCell>{brand.slug}</TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${brand.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {brand.status}
                                    </span>
                                </TableCell>
                                <TableCell>{brand.dateModified}</TableCell>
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
                                                    setSelectedIds([brand.id]);
                                                    setShowBrandInfo(true);
                                                    
                                                }
                                            } className='cursor-pointer'>
                                                <Eye className='h-4 w-4 mr-2' />
                                                View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => {
                                                setIsAddEditDialogOpen(true);
                                            }} className='cursor-pointer'>
                                                <Edit2Icon className='h-4 w-4 mr-2' />
                                                Edit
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
            <DialogContent className="w-[50vw] max-w-[1400px] max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{selectedIds.length === 1 ? 'Edit Brand' : 'Add New Brand'}</DialogTitle>
                    <DialogDescription>
                        {selectedIds.length === 1 ? 'Modify the details of the brand.' : 'Fill in the details to add a new brand.'}
                    </DialogDescription>
                </DialogHeader>
                <div className='grid gap-4 py-4'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='flex flex-col gap-2'>
                            <label htmlFor='brand-name' className='text-sm font-medium'>Brand Name</label>
                            <Input id='brand-name' placeholder='Enter brand name' onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label htmlFor='brand-email' className='text-sm font-medium'>Contact Email</label>
                            <Input id='brand-email' placeholder='Enter contact email' />
                        </div>
                    </div>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='flex flex-col gap-2'>
                            <label htmlFor='brand-logo' className='text-sm font-medium'>Logo URL</label>
                            <Input id='brand-logo' placeholder='Enter logo URL' />
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label htmlFor='brand-slug' className='flex items-center gap-2 text-sm font-medium'>Slug
                                <button
                                    type='button'
                                    onClick={() => setShowBrandInfo(prev => !prev)}
                                    >
                                    <CircleHelp className='ml-1 h-[13px] w-[13px] text-[#ff786cff]' />
                            </button>
                            </label>
                            <div className='flex items-center gap-3'>
                                <Input
                                    type='text'
                                    value={autoGenerate ? generatedSlug : slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    disabled={autoGenerate}
                                    className={`flex-1 py-2 px-3 focus-visible:ring-[#ff786cff] ${autoGenerate ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                                />
                                    
                                {showBrandInfo && (
                                    <div className="mt-2 rounded-md bg-[#ff786cff]/20 px-3 py-2 text-xs text-orange-700">
                                        <strong>Auto-generate</strong> is enabled, the slug will be automatically created based on the brand name and cannot be edited manually.
                                    </div>
                                )}
                                <div className='ml-auto flex items-center gap-2'>
                                        <p className='text-sm text-gray-600'>Auto generate</p>
                                        <button
                                            type='button'
                                            onClick={() => {
                                                setAutoGenerate(prev => {
                                                    const next = !prev;
                                                    if (!next) {
                                                        // turning auto-generate OFF: seed editable slug with generated value
                                                        setSlug(generatedSlug);
                                                    }
                                                    return next;
                                                })
                                            }}
                                            className={`w-12 h-6 flex items-center rounded-full p-1 ${autoGenerate ? 'bg-primary' : 'bg-gray-300'}`}
                                        >
                                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${autoGenerate ? 'translate-x-5' : 'translate-x-0'}`} />
                                                
                                        </button>
                                </div>

                            </div>
                        
                        </div>
                    </div>
                    <div>
                        <label htmlFor='brand-description' className='text-sm font-medium'>
                            Description
                        </label>
                        <textarea
                            className='w-full border rounded-md py-2 px-3'
                            rows={4}
                        />
                    </div>
                    <div className='flex flex-col gap-2'>
                        <label htmlFor='brand-status' className='text-sm font-medium'>Status</label>
                        <Select defaultValue='active'>
                            <SelectTrigger id='brand-status'>
                                <SelectValue placeholder='Select status' />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='active'>Active</SelectItem>
                                <SelectItem value='inactive'>Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant='outline' onClick={() => setIsAddEditDialogOpen(false)}>
                        Cancel
                    </Button>
                    <Button className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'>
                        {selectedIds.length === 1 ? 'Save Changes' : 'Add Brand'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        <Dialog open={showBrandInfo} onOpenChange={setShowBrandInfo}>
            <DialogContent className="w-[50vw] max-w-[1400px] max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{selectedBrandObj?.name || 'Brand Information'}</DialogTitle>
                    <DialogDescription>
                        View detail of {selectedBrandObj?.name || 'the brand'}, including its logo, description, and other relevant information.
                    </DialogDescription>
                </DialogHeader>
                <div className='mt-2'>
                            <div className='grid grid-cols-12 gap-y-3 gap-x-4 items-start'>
                                <div className='col-span-3 text-sm text-semibold text-gray-600 font-medium'>Brand Logo:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedBrandObj ? (
                                        <Image
                                            src={selectedBrandObj.logo || 'https://placehold.co/64x64'}
                                            alt={selectedBrandObj.name}
                                            width={64}
                                            height={64}
                                            className='h-16 w-16 object-contain'
                                            unoptimized
                                        />
                                    ) : (
                                        <div className='w-16 h-16 bg-gray-200 border border-gray-300 rounded-md flex items-center justify-center'>
                                            <span className='text-gray-500 text-xs'>No Logo</span>
                                        </div>
                                    )}
                                </div>
                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Name:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedBrandObj ? selectedBrandObj.name : 'Unknown Brand'}
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Slug:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedBrandObj ? selectedBrandObj.slug : 'unknown-brand'}
                                </div>

                                
                                


                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Products:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    <span className={`inline-block px-2 py-1 text-xs rounded-full ${selectedBrandObj && selectedBrandObj.productsCount > 0 ? 'bg-[#ff786cff]/20 text-[#ff786cff] text-semibold' : 'bg-[#ff786cff]/20 text-[#ff786cff] text-semibold'}`}>
                                        <strong>
                                            {selectedBrandObj ? selectedBrandObj.productsCount : '—'}
                                        </strong>
                                    </span>
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Description:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    <div className='max-w-[60ch]'>
                                        {selectedBrandObj ? selectedBrandObj.description : 'A wide range of electronic devices, from consumer gadgets to industrial equipment.'}
                                    </div>
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Status:</div>
                                <div className='col-span-9 text-sm'>
                                    {selectedBrandObj ? (
                                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${selectedBrandObj?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {selectedBrandObj?.status}
                                        </span>
                                    ) : (
                                        <span className='inline-block px-2 py-1 text-xs rounded-full bg-green-100 text-green-700'>Active</span>
                                    )}
                                </div>
                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Created Date:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedBrandObj ? selectedBrandObj.createdDate : '2023-01-01'}
                                </div>
                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Last Modified:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedBrandObj ? selectedBrandObj.dateModified : '2023-01-01'}
                                </div>
                            </div>
                        </div>
                <DialogFooter>
                    <Button variant='outline' onClick={() => setShowBrandInfo(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
            

        </div>
    );

};

export default BrandManagementPage;