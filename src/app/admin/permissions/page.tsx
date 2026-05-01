'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Search, MoreVertical, RotateCcw, Trash2 } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  listPermissions,
  createPermission,
  updatePermission,
  deletePermission,
  restorePermission,
} from '@/features/role/services/permission.service';
import type {
  Permission,
  CreatePermissionPayload,
  UpdatePermissionPayload,
} from '@/features/role/types/role.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

const EMPTY_FORM: CreatePermissionPayload = {
  resource: '',
  action: '',
  name: '',
  description: '',
  isActive: true,
};

export default function PermissionsPage() {
  const router = useRouter();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse>({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterResource, setFilterResource] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Permission | null>(null);
  const [formData, setFormData] = useState<CreatePermissionPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Permission | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listPermissions({
        page,
        limit: 20,
        search: searchQuery || undefined,
        resource: filterResource || undefined,
        action: filterAction || undefined,
        isActive:
          filterActive === 'true'
            ? true
            : filterActive === 'false'
              ? false
              : undefined,
      });
      setPermissions(res.permissions ?? []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to load permissions',
      );
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, filterResource, filterAction, filterActive]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditTarget(null);
    setFormData(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (permission: Permission) => {
    setEditTarget(permission);
    setFormData({
      resource: permission.resource,
      action: permission.action,
      name: permission.name,
      description: permission.description ?? '',
      isActive: permission.isActive,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (
      !formData.resource.trim() ||
      !formData.action.trim() ||
      !formData.name.trim()
    ) {
      toast.error('Resource, Action, and Name are required');
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        const payload: UpdatePermissionPayload = {
          name: formData.name,
          description: formData.description,
          isActive: formData.isActive,
        };
        await updatePermission(editTarget.id, payload);
        toast.success('Permission updated');
      } else {
        await createPermission(formData);
        toast.success('Permission created');
      }
      setDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save permission',
      );
    } finally {
      setSaving(false);
    }
  };

  const openDelete = (permission: Permission) => {
    setDeleteTarget(permission);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePermission(deleteTarget.id);
      toast.success('Permission deleted');
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete permission',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleRestore = async (permission: Permission) => {
    try {
      await restorePermission(permission.id);
      toast.success('Permission restored');
      fetchData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to restore permission',
      );
    }
  };

  const uniqueResources = Array.from(
    new Set(permissions.map((p) => p.resource).filter(Boolean)),
  ).sort();

  return (
    <div className='container mx-auto px-4 py-6'>
      <div className='rounded-lg bg-white p-6 shadow-md'>
        {/* Header */}
        <div className='mb-6 flex items-start justify-between'>
          <div>
            <h1 className='text-2xl font-bold'>Permission Management</h1>
            <p className='text-gray-600'>
              Manage system permissions assigned to roles.
            </p>
          </div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/'
                  className='hover:text-primary text-gray-500'
                >
                  Home
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/admin'
                  className='hover:text-primary text-gray-500'
                >
                  Admin
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/admin/roles'
                  className='hover:text-primary text-gray-500'
                >
                  Roles
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Permissions</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Filters */}
        <div className='mb-4 flex flex-wrap gap-3'>
          <div className='relative min-w-[200px] flex-1'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              className='pl-9'
              placeholder='Search permissions...'
              value={searchQuery}
              onChange={(e) => {
                setPage(1);
                setSearchQuery(e.target.value);
              }}
            />
          </div>
          <Select
            value={filterResource}
            onValueChange={(v) => {
              setPage(1);
              setFilterResource(v === '_all' ? '' : v);
            }}
          >
            <SelectTrigger className='w-40'>
              <SelectValue placeholder='Resource' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='_all'>All resources</SelectItem>
              {uniqueResources.map((r) => (
                <SelectItem
                  key={r}
                  value={r}
                >
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={filterActive}
            onValueChange={(v) => {
              setPage(1);
              setFilterActive(v === '_all' ? '' : v);
            }}
          >
            <SelectTrigger className='w-32'>
              <SelectValue placeholder='Status' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='_all'>All</SelectItem>
              <SelectItem value='true'>Active</SelectItem>
              <SelectItem value='false'>Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreate}>
            <Plus className='mr-2 h-4 w-4' />
            Add Permission
          </Button>
        </div>

        {/* Table */}
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='w-12' />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='py-12 text-center text-gray-500'
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : permissions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='py-12 text-center text-gray-400'
                  >
                    No permissions found.
                  </TableCell>
                </TableRow>
              ) : (
                permissions.map((p) => (
                  <TableRow
                    key={p.id}
                    className={p.deletedAt ? 'opacity-50' : ''}
                  >
                    <TableCell className='font-mono text-sm'>
                      {p.code}
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline'>{p.resource}</Badge>
                    </TableCell>
                    <TableCell>{p.action}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>
                      <Badge variant={p.isActive ? 'default' : 'secondary'}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                          >
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          {p.deletedAt ? (
                            <DropdownMenuItem onClick={() => handleRestore(p)}>
                              <RotateCcw className='mr-2 h-4 w-4' />
                              Restore
                            </DropdownMenuItem>
                          ) : (
                            <>
                              <DropdownMenuItem onClick={() => openEdit(p)}>
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className='text-red-600'
                                onClick={() => openDelete(p)}
                              >
                                <Trash2 className='mr-2 h-4 w-4' />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className='mt-4 flex items-center justify-between'>
            <p className='text-sm text-gray-500'>
              {pagination.totalItems} permission
              {pagination.totalItems !== 1 ? 's' : ''} total
            </p>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className='self-center text-sm'>
                {page} / {pagination.totalPages}
              </span>
              <Button
                variant='outline'
                size='sm'
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>
              {editTarget ? 'Edit Permission' : 'Create Permission'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-2'>
            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-1'>
                <Label>Resource *</Label>
                <Input
                  value={formData.resource}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, resource: e.target.value }))
                  }
                  placeholder='e.g. products'
                  disabled={!!editTarget}
                />
              </div>
              <div className='space-y-1'>
                <Label>Action *</Label>
                <Input
                  value={formData.action}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, action: e.target.value }))
                  }
                  placeholder='e.g. create'
                  disabled={!!editTarget}
                />
              </div>
            </div>
            <div className='space-y-1'>
              <Label>Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, name: e.target.value }))
                }
                placeholder='e.g. Create Products'
              />
            </div>
            <div className='space-y-1'>
              <Label>Description</Label>
              <Input
                value={formData.description ?? ''}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, description: e.target.value }))
                }
                placeholder='Optional description'
              />
            </div>
            <div className='flex items-center gap-3'>
              <Label>Active</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(v) =>
                  setFormData((f) => ({ ...f, isActive: v }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : editTarget ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Permission?</AlertDialogTitle>
            <AlertDialogDescription>
              This will soft-delete <strong>{deleteTarget?.name}</strong>. You
              can restore it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className='bg-red-600 hover:bg-red-700'
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
