 'use client';

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { MoreVertical, Plus,  X } from "lucide-react";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';


const initialAttributeList = [
    {
        name: 'Colors',
        values: ['Red', 'Green', 'Blue']
    },
    {
        name: 'Sizes',
        values: ['Small', 'Medium', 'Large']
    }
];
const VariantsManagement = () => {
    const [attributeList, setAttributeList] = useState(initialAttributeList);

    const [editingAttr, setEditingAttr] = useState<string | null>(null);
    const [newValueInputs, setNewValueInputs] = useState<Record<string, string>>({});

    const handleStartAdd = (name: string) => {
        setEditingAttr(name);
        setNewValueInputs((prev) => ({ ...prev, [name]: '' }));
    };

    const [showVariantForm, setShowVariantForm] = useState(false);
    const [variants, setVariants] = useState<Array<{id: number; sku: string; option: string; price: number; stock: number; status: string;}>>([]);
    const [variantForm, setVariantForm] = useState({ color: '', size: '', price: '', stock: '', status: '' });
    const [editingRowId, setEditingRowId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ color: '', size: '', price: '', stock: '', status: '' });

    const handleCancel = (name: string) => {
        setEditingAttr(null);
        setNewValueInputs((prev) => {
            const copy = { ...prev };
            delete copy[name];
            return copy;
        });
    };

    const handleChange = (name: string, value: string) => {
        setNewValueInputs((prev) => ({ ...prev, [name]: value }));
    };

    const handleConfirm = (name: string) => {
        const value = (newValueInputs[name] || '').trim();
        if (!value) return;

        setAttributeList((prev) =>
            prev.map((attr) =>
                attr.name === name ? { ...attr, values: [...attr.values, value] } : attr,
            ),
        );

        handleCancel(name);
    };

    return (
        <div>
            <div>
                <h2 className='text-xl font-semibold mb-2 border-b pb-2'>Attribute</h2>
                {attributeList.map((attr) => (
                    <div key={attr.name} className='mb-4'>
                        <h3 className='text-lg font-medium mb-1'>{attr.name}</h3>
                        <div className='flex flex-wrap gap-2'>
                            {attr.values.map((val) => (
                                <span
                                    key={val}
                                    className='px-3 py-1 bg-gray-200 rounded-full text-sm items-center flex'
                                >
                                    {val}
                                </span>
                            ))}
                            {editingAttr === attr.name ? (
                                <div className='mt-2 flex items-center gap-2'>
                                    <Input
                                        value={newValueInputs[attr.name] || ''}
                                        onChange={(e) => handleChange(attr.name, e.target.value)}
                                        placeholder={`Add ${attr.name}`}
                                        className='px-2 py-1'
                                    />
                                    <button
                                        onClick={() => handleConfirm(attr.name)}
                                        className='px-3 py-1 text-[#ff786cff] rounded hover:text-[#ff786cff]/80 hover:underline'
                                    >
                                        <Plus className='inline-block mr-1' size={16} />
                                        Add
                                    </button>
                                    <button
                                        onClick={() => handleCancel(attr.name)}
                                        className='px-3 py-1 hover:text-gray-500 hover:underline'
                                    >
                                        <X className='inline-block' size={16} />
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleStartAdd(attr.name)}
                                    className='mt-2 px-3 py-1  text-[#ff786cff] rounded hover:text-[#ff786cff]/80 hover:underline transition-colors'
                                >
                                    <Plus className='inline-block mr-1' size={16} />
                                    Add {attr.name}
                                </button>
                            )}
                        </div>

                    </div>
                ))}


            </div>
            <div className='mt-8'>
                <div className='flex items-center justify-between mb-4'>
                    <h2 className='text-xl font-semibold mb-4'>Variant</h2>
                    <button
                        onClick={() => setShowVariantForm(true)}
                        className='mb-4 px-3 py-1 bg-[#ff786cff] text-white rounded hover:bg-[#ff786cff]/90 transition-colors'
                    >
                        <Plus className='inline-block mr-1' size={16} />
                        Add Variant
                    </button>
                    
                    
                    
                </div>
                <Table className='w-full'>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Variant SKU</TableHead>
                            <TableHead>Option</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {showVariantForm && (
                            <TableRow className='bg-gray-50'>
                                <TableCell>Auto</TableCell>
                                <TableCell>
                                    <div className='flex gap-2'>
                                        <Select
                                            value={variantForm.color || undefined}
                                            onValueChange={(value) => setVariantForm((s) => ({ ...s, color: value }))}
                                        >
                                            <SelectTrigger className='w-36'>
                                                <SelectValue placeholder='Select color' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {attributeList.find(a => a.name.toLowerCase().includes('color'))?.values.map((v) => (
                                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={variantForm.size || undefined}
                                            onValueChange={(value) => setVariantForm((s) => ({ ...s, size: value }))}
                                        >
                                            <SelectTrigger className='w-36'>
                                                <SelectValue placeholder='Select size' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {attributeList.find(a => a.name.toLowerCase().includes('size'))?.values.map((v) => (
                                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Input value={variantForm.price} onChange={(e) => setVariantForm((s) => ({ ...s, price: e.target.value }))} placeholder='Price' />
                                </TableCell>
                                <TableCell>
                                    <Input value={variantForm.stock} onChange={(e) => setVariantForm((s) => ({ ...s, stock: e.target.value }))} placeholder='Stock' />
                                </TableCell>
                                <TableCell>
                                    <Select
                                        value={variantForm.status || undefined}
                                        onValueChange={(value) => setVariantForm((s) => ({ ...s, status: value }))}
                                    >
                                        <SelectTrigger className='w-36'>
                                            <SelectValue placeholder='Select status' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value='active'>Active</SelectItem>
                                            <SelectItem value='inactive'>Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell>
                                    <div className='flex gap-1'>
                                        <button
                                            onClick={() => {
                                                const color = variantForm.color.trim();
                                                const size = variantForm.size.trim();
                                                const option = [color, size].filter(Boolean).join(' / ');
                                                const price = parseFloat(variantForm.price || '0') || 0;
                                                const stock = parseInt(variantForm.stock || '0') || 0;
                                                if (!option) return;
                                                const id = Date.now();
                                                const sku = `SKU-${id}`;
                                                setVariants((prev) => [...prev, { id, sku, option, price, stock, status: variantForm.status || 'active' }]);
                                                setVariantForm({ color: '', size: '', price: '', stock: '', status: '' });
                                                setShowVariantForm(false);
                                            }}
                                            className='px-3 py-1 text-[#ff786cff] hover:underline hover:text-[#ff786cff]/80 transition-colors'
                                        >
                                            Add
                                        </button>
                                        <button onClick={() => { setShowVariantForm(false); setVariantForm({ color: '', size: '', price: '', stock: '', status: '' }); }} className='px-3 py-1 text-gray-600 hover:underline hover:text-gray-800 transition-colors'>
                                            Cancel
                                        </button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}

                        {variants.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className='py-6 text-center text-gray-500'>No variants yet.</TableCell>
                            </TableRow>
                        ) : (
                            variants.map((v) => (
                                editingRowId === v.id ? (
                                    <TableRow key={v.id} className='bg-white'>
                                        <TableCell>{v.sku}</TableCell>
                                        <TableCell>
                                            <div className='flex gap-2'>
                                                <Select value={editForm.color || undefined} onValueChange={(value) => setEditForm(s => ({ ...s, color: value }))}>
                                                    <SelectTrigger className='w-36'>
                                                        <SelectValue placeholder='Select color' />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {attributeList.find(a => a.name.toLowerCase().includes('color'))?.values.map((val) => (
                                                            <SelectItem key={val} value={val}>{val}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <Select value={editForm.size || undefined} onValueChange={(value) => setEditForm(s => ({ ...s, size: value }))}>
                                                    <SelectTrigger className='w-36'>
                                                        <SelectValue placeholder='Select size' />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {attributeList.find(a => a.name.toLowerCase().includes('size'))?.values.map((val) => (
                                                            <SelectItem key={val} value={val}>{val}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Input value={editForm.price} onChange={(e) => setEditForm(s => ({ ...s, price: e.target.value }))} />
                                        </TableCell>
                                        <TableCell>
                                            <Input value={editForm.stock} onChange={(e) => setEditForm(s => ({ ...s, stock: e.target.value }))} />
                                        </TableCell>
                                        <TableCell>
                                            <Select value={editForm.status || undefined} onValueChange={(value) => setEditForm(s => ({ ...s, status: value }))}>
                                                <SelectTrigger className='w-36'>
                                                    <SelectValue placeholder='Select status' />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value='active'>Active</SelectItem>
                                                    <SelectItem value='inactive'>Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell>
                                            <div className='flex gap-2'>
                                                <button onClick={() => {
                                                    const color = editForm.color.trim();
                                                    const size = editForm.size.trim();
                                                    const option = [color, size].filter(Boolean).join(' / ');
                                                    const price = parseFloat(editForm.price || '0') || 0;
                                                    const stock = parseInt(editForm.stock || '0') || 0;
                                                    if (!option) return;
                                                    setVariants(prev => prev.map(item => item.id === v.id ? { ...item, option, price, stock, status: editForm.status || 'active' } : item));
                                                    setEditingRowId(null);
                                                }} className='px-3 py-1 text-[#ff786cff] hover:underline'>Save</button>
                                                <button onClick={() => setEditingRowId(null)} className='px-3 py-1 text-gray-600 hover:underline'>Cancel</button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    <TableRow key={v.id}>
                                        <TableCell>{v.sku}</TableCell>
                                        <TableCell>{v.option}</TableCell>
                                        <TableCell>${v.price.toFixed(2)}</TableCell>
                                        <TableCell>{v.stock}</TableCell>
                                        <TableCell>{v.status}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant='ghost' size='icon' aria-label='Actions'>
                                                        <MoreVertical className='h-4 w-4 text-gray-600' />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem onClick={() => {
                                                        setEditingRowId(v.id);
                                                        // prefill edit form
                                                        const [color, size] = v.option.split(' / ').map(s => s.trim());
                                                        setEditForm({ color: color || '', size: size || '', price: String(v.price), stock: String(v.stock), status: v.status });
                                                    }}>
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => setVariants((prev) => prev.filter(x => x.id !== v.id))}>
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                            
                                        </TableCell>
                                    </TableRow>
                                )
                            ))
                        )}

                    </TableBody>

                </Table>
            </div>
        </div>
    );
};

export default VariantsManagement;