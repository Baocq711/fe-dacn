'use client';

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowUpDown, Asterisk, Check, CircleHelp, X, MoreVertical, Eye, Star, FilterIcon, Search, Plus, Edit2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import categoriesList from "@/lib/mockData/mockCategories";



const CategoriesManagementPage = () => {
    const columns = [
        
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'parentCategory', label: 'Parent Category' },
        { key: 'products', label: 'Products Quantity' },
        { key: 'description', label: 'Description' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
    ]
    const [filters, setFilters] = useState({
        query: '',
        status: null as string | null,
    });
    const [sortBy, setSortBy] = useState('id_asc');
    const router = useRouter();
    // Local mutable copy of categories for UI updates (seeded from mock data)
    const [categoriesState, setCategoriesState] = useState(() => categoriesList.map(c => ({ ...c })));
    const categories = categoriesState.filter(category => {
        const matchesQuery = category.name.toLowerCase().includes(filters.query.toLowerCase());
        const matchesStatus = filters.status ? category.status === filters.status : true;
        return matchesQuery && matchesStatus;
    });
    const sortedCategories = [...categories].sort((a, b) => {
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
    
    const findParentCategory = (categoryId: number) => {
        const parentCategory = categoriesState.find(category => category.id === categoryId);
        return parentCategory ? parentCategory.name : null;
    }
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
    const [autoGenerate, setAutoGenerate] = useState(true);
    const [slug, setSlug] = useState('')
    const [name, setName] = useState('')
    const [showCategoryInfo, setShowCategoryInfo] = useState(false)
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [deleteAction, setDeleteAction] = useState<'reassign' | 'delete' | null>('reassign');
    const [reassignTo, setReassignTo] = useState<string>('');
    const generatedSlug = useMemo(() => {
    return name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
    }, [name])

    // Local selected category object (from mock data) for synchronous detail views
    const selectedCategoryObj = selectedCategory != null ? categoriesState.find(c => c.id === selectedCategory) ?? null : null;

    return (
        <div className='bg-white mt-6 flex flex-col gap-6 px-2 py-4 rounded-lg shadow'>
            
            <div className="w-full">
                <div className='flex items-center justify-between w-full pr-4'>
                    <div className='whitespace-nowrap'>
                        <h1 className='text-2xl font-bold p-4'>
                            Categories Management
                        </h1>
                        <p className='text-gray-600 ml-4'>
                            This is where you can manage product categories.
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
                            Categories Management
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
                                placeholder='Search categories...'
                                value={filters.query}
                                onChange={(e) =>
                                    setFilters(f => ({ ...f, query: e.target.value }))
                                }
                                className='w-full py-2 px-3 pl-10'
                            />
                        </div>

                        <DropdownMenu>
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
                        </DropdownMenu>
                        {/* onClick={() => router.push('/admin/sales/products/categories/add')} */}
                        <div className='ml-auto'>
                            <Button variant='outline' className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/80 hover:text-white'
                                    onClick={() => {
                                        setIsAddEditDialogOpen(true);
                                    }}
                            >
                                <Plus className='h-4 w-4 mr-1' />
                                Add Category
                            </Button>
                            <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
                                <DialogContent className='w-[50vw] max-w-[1400px] max-h-[90vh]'>
                                    <DialogHeader>
                                        <DialogTitle>{selectedCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
                                        <DialogDescription>
                                            {selectedCategory ? 'Edit the details of the category.' : 'Fill in the details to add a new category.'}
                                        </DialogDescription>
                                    </DialogHeader>
                                    {/* Form fields for adding/editing category would go here */}
                                        <div>
                                            <div className='mb-4'>
                                                <div className='flex items-center gap-1 mb-1'>
                                                    <Label className='text-sm font-medium text-gray-700 mb-1'>
                                                        <span className='inline-block text-red-600 gap-2 mr-1'>
                                                            <Asterisk className='h-2 w-2' />
                                                        </span>
                                                        Category Name
                                                    </Label>
                                                </div>
                                                <Input
                                                    type='text'
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    className='w-full py-2 px-3 focus-visible:ring-[#ff786cff]'
                                                />
                                            </div>
                                            <div className='mb-4'>
                                                <div className='flex items-center gap-1 mb-2'>
                                                    <Label className='text-sm font-medium text-gray-700 mb-1'>
                                                        Slug
                                                    </Label>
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
                                                            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${autoGenerate ? 'bg-primary' : 'bg-gray-300'}`}
                                                        >
                                                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${autoGenerate ? 'translate-x-6' : 'translate-x-0'}`} />
                                                                
                                                        </button>
                                                    </div>
                                                </div>
                                                <Input
                                                    type='text'
                                                    value={autoGenerate ? generatedSlug : slug}
                                                    onChange={(e) => setSlug(e.target.value)}
                                                    disabled={autoGenerate}
                                                    className='w-full py-2 px-3 focus-visible:ring-[#ff786cff]'
                                                    />
                                                <p className='text-sm text-orange-600'>
                                                    Slug is unique and valid.
                                                </p>
                                            </div>
                                            <div className='mb-4'>
                                                <div className='flex items-center gap-1 mb-1'>
                                                    <Label className='text-sm font-medium text-gray-700 mb-1'>
                                                        Parent Category
                                                    </Label>
                                                    <button
                                                        type='button'
                                                        onClick={() => setShowCategoryInfo(prev => !prev)}
                                                        >
                                                        <CircleHelp className='h-4 w-4 text-gray-600' />
                                                    </button>
                                                    
                                                </div>
                                                <Select value={reassignTo} onValueChange={setReassignTo}>
                                                    <SelectTrigger className='w-full'>
                                                        <SelectValue placeholder='None' />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value=''>None</SelectItem>
                                                        {categoriesList.map(category => (
                                                            <SelectItem key={category.id} value={String(category.id)}>
                                                                {category.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {/* {showCategoryInfo && (
                                                    <p className="mt-2 text-xs text-gray-500">
                                                        Categories can be organized hierarchically. Selecting
                                                        <span className="font-medium"> "No Parent" </span>
                                                        makes this a top-level category.
                                                    </p>
                                                )} */}
                                                {showCategoryInfo && (
                                                    <div className="mt-2 rounded-md bg-[#ff786cff]/20 px-3 py-2 text-xs text-orange-700">
                                                        Categories can be organized hierarchically. Selecting
                                                        <span className="font-semibold"> "No Parent" </span>
                                                        makes this a top-level category.
                                                    </div>
                                                )}
                                            </div>
                                            <div className='mb-4'>
                                                <div className='flex items-center gap-1 mb-1'>
                                                    <Label className='text-sm font-medium text-gray-700 mb-1'>
                                                        Description
                                                    </Label>
                                                </div>
                                                <textarea className='w-full border rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#ff786cff] focus:border-transparent' rows={4} />
                                            </div>
                                            
                                        </div>
                                    <DialogFooter>
                                        <Button variant='outline' onClick={() => setIsAddEditDialogOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={() => {
                                            // Handle save logic here
                                            setIsAddEditDialogOpen(false);
                                        }}>
                                            {selectedCategory ? categoriesList.find(c => c.id === selectedCategory)?.status === 'active' ? 'Update' : 'Activate' : 'Create'}
                                            
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </div>
            </div>
            <div className='w-full px-4'>
                <Table className=' w-full'>
                    <TableHeader>
                        <TableRow>
                        <TableHead><Checkbox /></TableHead>
      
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
                    {sortedCategories.map(category => (
                        <TableRow key={category.id} className='hover:bg-gray-50 cursor-pointer' onClick={() => router.push(`/admin/sales/products/categories/${category.id}`)}>
                            <TableCell><Checkbox /></TableCell>
                            <TableCell>{category.id}</TableCell>
                            <TableCell>{category.name}</TableCell>
                            <TableCell>{findParentCategory(category.parentCategory as any)}</TableCell>
                            <TableCell>{category.products}</TableCell>
                            <TableCell className="max-w-xs truncate">{category.description}</TableCell>
                            <TableCell>{category.slug}</TableCell>
                            <TableCell>
                                {category.status === 'active' ? (
                                    <span className='text-green-500 rounded-full border border-green-500 px-2 py-1 text-xs'>
                                        Active
                                    </span>
                                ) : (
                                    <span className='text-red-500 rounded-full border border-red-500 px-2 py-1 text-xs'>
                                        Inactive
                                    </span>
                                )}
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant='ghost' size='icon' aria-label='Category actions'>
                                            <MoreVertical className='h-4 w-4 text-gray-600' />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align='end' className='w-40'>
                                        <DropdownMenuItem onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedCategory(category.id);
                                            setShowCategoryInfo(true);
                                        }} className='cursor-pointer'>
                                            <Eye className='h-4 w-4 mr-2' />
                                            View Details
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={
                                            (e) => {
                                                e.stopPropagation();
                                                setSelectedCategory(category.id);
                                                setIsAddEditDialogOpen(true);
                                            }
                                        } className='cursor-pointer'>
                                            <Edit2Icon className='h-4 w-4 mr-2' />
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedCategory(category.id);
                                            setShowDeleteConfirmation(true);
                                            
                                        }}
                                            className='cursor-pointer text-red-600'>
                                            <X className='h-4 w-4 mr-2' />
                                            Inactive
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}

                </TableBody>
            </Table>
            <Dialog open={showCategoryInfo} onOpenChange={setShowCategoryInfo}>
                <DialogContent className='w-[50vw] max-w-[1400px] max-h-[90vh]'>
                    <DialogHeader>
                        <DialogTitle>Category Details</DialogTitle>
                        <DialogDescription>
                            Here you can view more details about the category.
                        </DialogDescription>
                    </DialogHeader>
                        {/* Category details content goes here */}
                        <div className='mt-2'>
                            <div className='grid grid-cols-12 gap-y-3 gap-x-4 items-start'>
                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Name:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedCategoryObj ? selectedCategoryObj.name : 'Electronic'}
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Slug:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedCategoryObj ? selectedCategoryObj.slug : 'electronics'}
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Parent:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedCategoryObj ? findParentCategory(selectedCategoryObj.parentCategory as any) : 'Root Category'}
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Products:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    {selectedCategoryObj ? selectedCategoryObj.products : '—'}
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Description:</div>
                                <div className='col-span-9 text-sm text-gray-800'>
                                    <div className='max-w-[60ch]'>
                                        {selectedCategoryObj ? selectedCategoryObj.description : 'A wide range of electronic devices, from consumer gadgets to industrial equipment.'}
                                    </div>
                                </div>

                                <div className='col-span-3 text-sm text-gray-600 font-medium'>Status:</div>
                                <div className='col-span-9 text-sm'>
                                    {selectedCategoryObj ? (
                                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${selectedCategoryObj?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {selectedCategoryObj?.status}
                                        </span>
                                    ) : (
                                        <span className='inline-block px-2 py-1 text-xs rounded-full bg-green-100 text-green-700'>active</span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant='outline' onClick={() => setShowCategoryInfo(false)}>Close</Button>
                        </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={showDeleteConfirmation} onOpenChange={setShowDeleteConfirmation}>
                <DialogContent className='w-[30vw] max-w-[600px]'>
                    <DialogHeader>
                        <DialogTitle>Confirm Deletion</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{selectedCategoryObj?.name}</strong>? This will affect <strong>{selectedCategoryObj?.products}</strong> products.
                        </DialogDescription>
                    </DialogHeader>
                    <div>
                        <RadioGroup
                            value={deleteAction ?? 'reassign'}
                            onValueChange={(value) => setDeleteAction(value as 'reassign' | 'delete')}
                            className='space-y-3'
                        >
                            <div className='flex items-center gap-2 text-sm text-gray-700 mb-1'>
                                <RadioGroupItem value='reassign' id='delete-action-reassign' />
                                <Label htmlFor='delete-action-reassign'>Reassign products to:</Label>
                                <Select
                                    value={reassignTo}
                                    onValueChange={setReassignTo}
                                >
                                    <SelectTrigger className='ml-2 h-8 w-52'>
                                        <SelectValue placeholder='Uncategorized' />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value=''>Uncategorized</SelectItem>
                                        {categoriesState.filter(c => c.id !== selectedCategory).map(category => (
                                            <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className='flex items-center gap-2 text-sm text-gray-700 mb-4'>
                                <RadioGroupItem value='delete' id='delete-action-delete' />
                                <Label htmlFor='delete-action-delete'>Delete all associated products permanently.</Label>
                            </div>
                        </RadioGroup>
                        <div className='flex items-center gap-2 text-sm text-gray-700'>
                            <Checkbox id='delete-confirmation' />
                            <Label htmlFor='delete-confirmation'>I understand that this action cannot be undone.</Label>
                        </div>
                    </div>
                    <DialogFooter className='justify-end gap-2'>
                        <Button variant='outline' onClick={() => setShowDeleteConfirmation(false)}>
                            Cancel
                        </Button>
                        <Button variant='destructive' onClick={() => {
                            if (selectedCategory != null) {
                                setCategoriesState(prev => prev.map(c => c.id === selectedCategory ? { ...c, status: 'inactive' } : c));
                            }
                            setShowDeleteConfirmation(false);
                        }} className="bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90">
                            Inactive
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            </div>
        </div>

    );
};

export default CategoriesManagementPage;