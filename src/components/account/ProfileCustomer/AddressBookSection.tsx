'use client';

import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import type { Address } from '@/features/account/types/address.types';
import {
  createAddressAction,
  updateAddressAction,
  deleteAddressAction,
} from '@/features/account/actions/address.action';
import { createInitialActionState } from '@/lib/actions/safe-action';
import { useServerActionToast } from '@/lib/hooks/use-server-action-toast';

import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogHeader,
} from '@/components/ui/dialog';
import { MapPin, Plus } from 'lucide-react';
import AddressCard from './AddressCard';
import AddressForm from './AddressForm';

const MAX_ADDRESSES = 5;

type DialogMode = 'list' | 'add' | 'edit';

interface AddressBookSectionProps {
  addresses: Address[];
}

const AddressBookSection = ({ addresses }: AddressBookSectionProps) => {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>('list');
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Server actions
  const [createState, createFormAction, isCreatePending] = useActionState(
    createAddressAction,
    createInitialActionState(),
  );
  useServerActionToast(createState);

  const [updateState, updateFormAction, isUpdatePending] = useActionState(
    updateAddressAction,
    createInitialActionState(),
  );
  useServerActionToast(updateState);

  // Sau khi tạo/sửa thành công → trở về list
  useEffect(() => {
    if (createState.eventId > 0 && createState.ok) {
      setDialogMode('list');
    }
  }, [createState.eventId, createState.ok]);

  useEffect(() => {
    if (updateState.eventId > 0 && updateState.ok) {
      setDialogMode('list');
      setEditingAddress(null);
    }
  }, [updateState.eventId, updateState.ok]);

  const handleEdit = useCallback((address: Address) => {
    setEditingAddress(address);
    setDialogMode('edit');
  }, []);

  const handleDelete = useCallback(async () => {
    if (!deletingId) return;

    setIsDeleting(true);
    try {
      const result = await deleteAddressAction(deletingId);
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  }, [deletingId, router]);

  const handleSetDefaultShipping = useCallback(
    (addressId: string) => {
      const formData = new FormData();
      formData.append('addressId', addressId);
      formData.append('isDefaultShipping', 'true');
      startTransition(() => updateFormAction(formData));
    },
    [updateFormAction],
  );

  const handleSetDefaultBilling = useCallback(
    (addressId: string) => {
      const formData = new FormData();
      formData.append('addressId', addressId);
      formData.append('isDefaultBilling', 'true');
      startTransition(() => updateFormAction(formData));
    },
    [updateFormAction],
  );

  const handleCreateSubmit = useCallback(
    (formData: FormData) => {
      startTransition(() => createFormAction(formData));
    },
    [createFormAction],
  );

  const handleUpdateSubmit = useCallback(
    (formData: FormData) => {
      startTransition(() => updateFormAction(formData));
    },
    [updateFormAction],
  );

  const handleDialogOpenChange = useCallback((open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setDialogMode('list');
      setEditingAddress(null);
    }
  }, []);

  const shippingAddress = addresses.find((a) => a.isDefaultShipping);
  const billingAddress = addresses.find((a) => a.isDefaultBilling);
  const canAdd = addresses.length < MAX_ADDRESSES;

  return (
    <div className='mt-4 border-t pt-6'>
      <h2 className='mt-2 mb-4 text-2xl font-semibold'>Sổ địa chỉ</h2>

      <p className='text-sm text-gray-600'>
        Quản lý địa chỉ đã lưu để thanh toán nhanh hơn.
      </p>

      <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div className='rounded-md border bg-white p-4'>
          <p className='text-sm font-medium text-gray-700'>
            Địa chỉ giao hàng:{' '}
            {shippingAddress?.label ?? 'Chưa đặt địa chỉ giao hàng'}
          </p>
          <p className='mt-2 text-sm text-gray-500'>
            {shippingAddress
              ? `${shippingAddress.name} - ${shippingAddress.detail}`
              : 'Chưa đặt địa chỉ giao hàng'}
          </p>
        </div>

        <div className='rounded-md border bg-white p-4'>
          <p className='text-sm font-medium text-gray-700'>
            Địa chỉ thanh toán:{' '}
            {billingAddress?.label ?? 'Chưa đặt địa chỉ thanh toán'}
          </p>
          <p className='mt-2 text-sm text-gray-500'>
            {billingAddress
              ? `${billingAddress.name} - ${billingAddress.detail}`
              : 'Chưa đặt địa chỉ thanh toán'}
          </p>
        </div>
      </div>

      <div className='mt-4 flex justify-end'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setDialogOpen(true)}
        >
          <MapPin className='mr-2 h-4 w-4' />
          Quản lý địa chỉ
        </Button>
      </div>

      {/* Dialog chính */}
      <Dialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
      >
        <DialogContent
          className='z-52 max-h-[80vh] w-full max-w-2xl overflow-auto'
          style={{
            maxWidth: '42rem',
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'list' && 'Quản lý địa chỉ'}
              {dialogMode === 'add' && 'Thêm địa chỉ mới'}
              {dialogMode === 'edit' && 'Sửa địa chỉ'}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === 'list' && `Bạn có ${addresses.length} địa chỉ.`}
              {dialogMode === 'add' && 'Điền thông tin để thêm địa chỉ mới.'}
              {dialogMode === 'edit' && 'Chỉnh sửa thông tin địa chỉ.'}
            </DialogDescription>
          </DialogHeader>

          {/* Chế độ danh sách */}
          {dialogMode === 'list' && (
            <div className='space-y-3'>
              {addresses.length === 0 ? (
                <p className='py-8 text-center text-sm text-gray-500'>
                  Chưa có địa chỉ nào được lưu.
                </p>
              ) : (
                addresses.map((address) => (
                  <AddressCard
                    key={address.addressId}
                    address={address}
                    onEdit={handleEdit}
                    onDelete={(id) => setDeletingId(id)}
                    onSetDefaultShipping={handleSetDefaultShipping}
                    onSetDefaultBilling={handleSetDefaultBilling}
                    isDeleting={isDeleting || isUpdatePending}
                  />
                ))
              )}

              <div className='flex items-center justify-between pt-2'>
                <p className='text-sm text-amber-600'>
                  {!canAdd && <>Bạn đã đạt giới hạn địa chỉ.</>}
                </p>
                <Button
                  variant='default'
                  size='sm'
                  onClick={() => setDialogMode('add')}
                  disabled={!canAdd}
                >
                  <Plus className='mr-2 h-4 w-4' />
                  Thêm địa chỉ
                </Button>
              </div>
            </div>
          )}

          {/* Chế độ thêm */}
          {dialogMode === 'add' && (
            <AddressForm
              isPending={isCreatePending}
              onSubmit={handleCreateSubmit}
              onCancel={() => setDialogMode('list')}
            />
          )}

          {/* Chế độ sửa */}
          {dialogMode === 'edit' && editingAddress && (
            <AddressForm
              defaultValues={editingAddress}
              isPending={isUpdatePending}
              onSubmit={handleUpdateSubmit}
              onCancel={() => {
                setDialogMode('list');
                setEditingAddress(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Xác nhận xóa */}
      <AlertDialog
        open={!!deletingId}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
      >
        <AlertDialogContent className='z-53'>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const target = addresses.find(
                  (a) => a.addressId === deletingId,
                );
                const isDefault =
                  target?.isDefaultShipping || target?.isDefaultBilling;
                return isDefault
                  ? 'Địa chỉ này đang được đặt làm mặc định. Vui lòng chuyển địa chỉ mặc định sang địa chỉ khác trước khi xóa.'
                  : 'Bạn có chắc chắn muốn xóa địa chỉ này? Hành động không thể hoàn tác.';
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            {(() => {
              const target = addresses.find((a) => a.addressId === deletingId);
              const isDefault =
                target?.isDefaultShipping || target?.isDefaultBilling;
              return (
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={isDeleting || isDefault}
                >
                  {isDeleting ? 'Đang xóa...' : 'Xóa'}
                </AlertDialogAction>
              );
            })()}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AddressBookSection;
