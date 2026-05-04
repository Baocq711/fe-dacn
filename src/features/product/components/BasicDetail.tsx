import { useForm, Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type ProductFormValues = {
  title: string;
  tag: string;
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
      tag: '',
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
          <Label className='text-gray-430'>Tên sản phẩm</Label>
          <Input
            {...register('title')}
            placeholder='Nhập tên sản phẩm'
          />
          {errors.title && (
            <p className='text-sm text-red-500'>{errors.title.message}</p>
          )}
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          {/* Tag */}
          <div className='space-y-1'>
            <Label className='text-gray-430'>Tag</Label>
            <Controller
              control={control}
              name='tag'
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Select tag' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='tag1'>Tag 1</SelectItem>
                    <SelectItem value='tag2'>Tag 2</SelectItem>
                    <SelectItem value='tag3'>Tag 3</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.tag && (
              <p className='text-sm text-red-500'>{errors.tag.message}</p>
            )}
          </div>

          {/* Category */}
          <div className='space-y-1'>
            <Label className='text-gray-430'>Danh mục sản phẩm</Label>
            <Controller
              control={control}
              name='category'
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Chọn danh mục' />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <SelectItem
                        key={cat.id}
                        value={cat.id}
                      >
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && (
              <p className='text-sm text-red-500'>{errors.category.message}</p>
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
