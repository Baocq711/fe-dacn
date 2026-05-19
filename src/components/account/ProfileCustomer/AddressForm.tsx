'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  createAddressSchema,
  type CreateAddressInput,
} from '@/features/account/schemas/address.schema';
import {
  fetchProvinces,
  fetchDistricts,
  fetchWards,
} from '@/features/account/services/location.service';
import type {
  Address,
  District,
  Province,
  Ward,
} from '@/features/account/types/address.types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Value } from 'react-phone-number-input';
import { Loader2 } from 'lucide-react';

interface AddressFormProps {
  defaultValues?: Address;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const AddressForm = ({
  defaultValues,
  isPending,
  onSubmit,
  onCancel,
}: AddressFormProps) => {
  const isEditMode = !!defaultValues;

  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);

  const form = useForm<CreateAddressInput>({
    resolver: zodResolver(createAddressSchema),
    defaultValues: {
      label: defaultValues?.label ?? '',
      name: defaultValues?.name ?? '',
      phone: defaultValues?.phone ?? '',
      provinceCode: defaultValues?.provinceCode ?? '',
      districtCode: defaultValues?.districtCode ?? '',
      wardCode: defaultValues?.wardCode ?? '',
      detail: defaultValues?.detail ?? '',
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = form;

  const provinceCode = useWatch({
    control,
    name: 'provinceCode',
  });

  const districtCode = useWatch({
    control,
    name: 'districtCode',
  });

  // Tải danh sách tỉnh/thành khi mount
  useEffect(() => {
    setLoadingProvinces(true);
    fetchProvinces()
      .then(setProvinces)
      .finally(() => setLoadingProvinces(false));
  }, []);

  // Tải quận/huyện khi chọn tỉnh
  useEffect(() => {
    if (!provinceCode) {
      setDistricts([]);
      setWards([]);
      return;
    }

    setLoadingDistricts(true);
    fetchDistricts(provinceCode)
      .then((data) => {
        setDistricts(data);
        // Nếu không phải edit mode hoặc province đã thay đổi, reset district/ward
        if (!defaultValues || provinceCode !== defaultValues.provinceCode) {
          setValue('districtCode', '');
          setValue('wardCode', '');
          setWards([]);
        }
      })
      .finally(() => setLoadingDistricts(false));
  }, [provinceCode, defaultValues, setValue]);

  // Tải phường/xã khi chọn quận
  useEffect(() => {
    if (!districtCode) {
      setWards([]);
      return;
    }

    setLoadingWards(true);
    fetchWards(districtCode)
      .then((data) => {
        setWards(data);
        // Nếu không phải edit mode hoặc district đã thay đổi, reset ward
        if (!defaultValues || districtCode !== defaultValues.districtCode) {
          setValue('wardCode', '');
        }
      })
      .finally(() => setLoadingWards(false));
  }, [districtCode, defaultValues, setValue]);

  const handleFormSubmit = useCallback(
    (data: CreateAddressInput) => {
      const formData = new FormData();

      if (isEditMode) {
        formData.append('addressId', defaultValues.addressId);
      }

      if (data.label) formData.append('label', data.label);
      formData.append('name', data.name);
      formData.append('phone', data.phone);
      formData.append('provinceCode', data.provinceCode);
      formData.append('districtCode', data.districtCode);
      formData.append('wardCode', data.wardCode);
      formData.append('detail', data.detail);

      onSubmit(formData);
    },
    [isEditMode, defaultValues, onSubmit],
  );

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className='space-y-4'
    >
      {/* Label */}
      <div className='space-y-1'>
        <Label className='text-sm font-medium text-gray-700'>
          <span className='text-red-500'>*</span> Nhãn địa chỉ
        </Label>
        <Input
          {...register('label')}
          placeholder='VD: Nhà, Văn phòng...'
          aria-invalid={!!errors.label}
          disabled={isPending}
        />
        {errors.label && (
          <p className='text-sm text-red-500'>{errors.label.message}</p>
        )}
      </div>

      {/* Tên + SĐT */}
      <div className='grid grid-cols-2 gap-4'>
        <div className='space-y-1'>
          <Label className='text-sm font-medium text-gray-700'>
            <span className='text-red-500'>*</span> Tên người nhận
          </Label>
          <Input
            {...register('name')}
            placeholder='Nguyễn Văn A'
            aria-invalid={!!errors.name}
            disabled={isPending}
          />
          {errors.name && (
            <p className='text-sm text-red-500'>{errors.name.message}</p>
          )}
        </div>

        <div className='space-y-1'>
          <Label className='text-sm font-medium text-gray-700'>
            <span className='text-red-500'>*</span> Số điện thoại
          </Label>
          <PhoneInput
            value={
              (useWatch({ control, name: 'phone' }) || undefined) as
                | Value
                | undefined
            }
            onChange={(val) =>
              setValue('phone', val ?? '', { shouldValidate: true })
            }
            defaultCountry='VN'
            disabled={isPending}
            listClassName='h-[300px] overflow-y-auto'
          />
          {errors.phone && (
            <p className='text-sm text-red-500'>{errors.phone.message}</p>
          )}
        </div>
      </div>

      {/* Cascade: Tỉnh → Quận → Phường */}
      <div className='grid grid-cols-3 gap-4'>
        <div className='space-y-1'>
          <Label className='text-sm font-medium text-gray-700'>
            <span className='text-red-500'>*</span> Tỉnh / Thành phố
          </Label>
          <Select
            value={useWatch({ control, name: 'provinceCode' })}
            onValueChange={(val) =>
              setValue('provinceCode', val, { shouldValidate: true })
            }
            disabled={isPending || loadingProvinces}
          >
            <SelectTrigger className='w-full'>
              <SelectValue
                placeholder={
                  loadingProvinces ? 'Đang tải...' : 'Chọn tỉnh / thành'
                }
              />
            </SelectTrigger>
            <SelectContent
              position='popper'
              side='bottom'
              className='z-52 max-h-60'
            >
              {provinces.map((p) => (
                <SelectItem
                  key={p.code}
                  value={p.code}
                >
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.provinceCode && (
            <p className='text-sm text-red-500'>
              {errors.provinceCode.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label className='text-sm font-medium text-gray-700'>
            <span className='text-red-500'>*</span> Quận / Huyện
          </Label>
          <Select
            value={useWatch({ control, name: 'districtCode' })}
            onValueChange={(val) =>
              setValue('districtCode', val, { shouldValidate: true })
            }
            disabled={isPending || loadingDistricts || !provinceCode}
          >
            <SelectTrigger className='w-full'>
              <SelectValue
                placeholder={
                  loadingDistricts ? 'Đang tải...' : 'Chọn quận / huyện'
                }
              />
            </SelectTrigger>
            <SelectContent
              position='popper'
              side='bottom'
              className='z-52 max-h-60'
            >
              {districts.map((d) => (
                <SelectItem
                  key={d.code}
                  value={d.code}
                >
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.districtCode && (
            <p className='text-sm text-red-500'>
              {errors.districtCode.message}
            </p>
          )}
        </div>

        <div className='space-y-1'>
          <Label className='text-sm font-medium text-gray-700'>
            <span className='text-red-500'>*</span> Phường / Xã
          </Label>
          <Select
            value={useWatch({ control, name: 'wardCode' })}
            onValueChange={(val) =>
              setValue('wardCode', val, { shouldValidate: true })
            }
            disabled={isPending || loadingWards || !districtCode}
          >
            <SelectTrigger className='w-full'>
              <SelectValue
                placeholder={loadingWards ? 'Đang tải...' : 'Chọn phường / xã'}
              />
            </SelectTrigger>
            <SelectContent
              position='popper'
              side='bottom'
              className='z-52 max-h-60'
            >
              {wards.map((w) => (
                <SelectItem
                  key={w.code}
                  value={w.code}
                >
                  {w.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.wardCode && (
            <p className='text-sm text-red-500'>{errors.wardCode.message}</p>
          )}
        </div>
      </div>

      {/* Địa chỉ chi tiết */}
      <div className='space-y-1'>
        <Label className='text-sm font-medium text-gray-700'>
          <span className='text-red-500'>*</span> Địa chỉ chi tiết
        </Label>
        <Input
          {...register('detail')}
          placeholder='Số nhà, tên đường, tòa nhà...'
          aria-invalid={!!errors.detail}
          disabled={isPending}
        />
        {errors.detail && (
          <p className='text-sm text-red-500'>{errors.detail.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className='flex justify-end gap-2 pt-2'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onCancel}
          disabled={isPending}
        >
          Hủy
        </Button>
        <Button
          type='submit'
          size='sm'
          disabled={isPending}
        >
          {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
          {isEditMode ? 'Cập nhật' : 'Thêm địa chỉ'}
        </Button>
      </div>
    </form>
  );
};

export default AddressForm;
