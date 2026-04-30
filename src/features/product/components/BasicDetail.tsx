
import { useForm, Controller } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import RichTextEditor from '@/components/ui/rich-text-editor';
import * as React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type ProductFormValues = {
    title: string;
    brand: string;
    category: string;
    description: string;
};

const CATEGORY_OPTIONS = [
    { id: 'cat-1', name: 'Category 1' },
    { id: 'cat-2', name: 'Category 2' },
    { id: 'cat-3', name: 'Category 3' },
];

const BasicDetail = () => {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<ProductFormValues>({
        defaultValues: {
          title: '',
          brand: '',
          category: '',
          description: '',
        },
    });
    
    const onSubmit = (data: ProductFormValues) => {
        console.log('FORM DATA:', data);
    };

    return (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className='flex flex-col gap-4 rounded-lg p-6'
        >
          {/* Header */}
            <div className='flex flex-col gap-4'>
            {/* Product Title */}
            <div className='space-y-1'>
                <Label className='text-gray-430'>Product Title</Label>
                <Input
                {...register('title')}
                placeholder='Enter product title'
                />
                {errors.title && (
                <p className='text-sm text-red-500'>{errors.title.message}</p>
                )}
            </div>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                {/* Brand */}
                <div className='space-y-1'>
                <Label className='text-gray-430'>Brand</Label>
                <Controller
                    control={control}
                    name='brand'
                    render={({ field }) => (
                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                            <SelectTrigger>
                                <SelectValue placeholder='Select brand' />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='brand1'>Brand 1</SelectItem>
                                <SelectItem value='brand2'>Brand 2</SelectItem>
                                <SelectItem value='brand3'>Brand 3</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                />
                {errors.brand && (
                    <p className='text-sm text-red-500'>{errors.brand.message}</p>
                )}
                </div>

                {/* Category */}
                <div className='space-y-1'>
                <Label className='text-gray-430'>Category</Label>
                <Controller
                    control={control}
                    name='category'
                    render={({ field }) => (
                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                            <SelectTrigger>
                                <SelectValue placeholder='Select category' />
                            </SelectTrigger>
                            <SelectContent>
                                {CATEGORY_OPTIONS.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                />
                {errors.category && (
                    <p className='text-sm text-red-500'>
                    {errors.category.message}
                    </p>
                )}
                </div>
            </div>

            {/* Description (Controlled component) */}
            {/* <div className='space-y-1'>
                <Label>Description</Label>
                <Controller
                control={control}
                name='description'
                render={({ field }) => (
                    <RichTextEditor
                    value={field.value}
                    onChange={field.onChange}
                    />
                )}
                />
            </div> */}
            </div>
        </form>
    );
};

export default BasicDetail;