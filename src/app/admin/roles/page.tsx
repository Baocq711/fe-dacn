'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  MoreVertical,
  RotateCcw,
  Trash2,
  MoveRight,
} from 'lucide-react';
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
  listRoles,
  deleteRole,
  restoreRole,
} from '@/features/role/services/role.service';
import type { Role } from '@/features/role/types/role.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

const tabs = [
  { key: 'all', label: 'All Roles' },
  { key: 'permissions', label: 'Permissions' },
];

export default function RoleManagementPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');

  const [roles, setRoles] = useState<Role[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse>({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listRoles({
        page,
        limit: 20,
        search: searchQuery || undefined,
        isActive:
          filterActive === 'true'
            ? true
            : filterActive === 'false'
              ? false
              : undefined,
        includePermissionCount: true,
      });
      setRoles(res.roles ?? []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, filterActive]);

  useEffect(() => {
    if (activeTab === 'all') {
      fetchData();
    }
  }, [fetchData, activeTab]);

  const handleTabClick = (key: string) => {
    if (key === 'permissions') {
      router.push('/admin/permissions');
      return;
    }
    setActiveTab(key);
  };

  const openDelete = (role: Role) => {
    setDeleteTarget(role);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteRole(deleteTarget.roleId);
      toast.success('Role deleted');
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete role');
    } finally {
      setDeleting(false);
    }
  };

  const handleRestore = async (role: Role) => {
    try {
      await restoreRole(role.roleId);
      toast.success('Role restored');
      fetchData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to restore role',
      );
    }
  };

  return (
    <div className='container mx-auto px-4 py-6'>
      <div className='rounded-lg bg-white p-6 shadow-md'>
        {/* Header */}
        <div className='mb-6 flex items-start justify-between'>
          <div>
            <h1 className='text-2xl font-bold'>Quản Lí Vai Trò</h1>
            <p className='text-gray-600'>
              Quản lý vai trò người dùng và các quyền liên quan.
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
                <BreadcrumbPage>Quản Lí Vai Trò</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Tabs */}
        <div className='mb-4 flex gap-2 border-b'>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => handleTabClick(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className='mb-4 flex flex-wrap gap-3'>
          <div className='relative min-w-50 flex-1'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              className='pl-9'
              placeholder='Search roles...'
              value={searchQuery}
              onChange={(e) => {
                setPage(1);
                setSearchQuery(e.target.value);
              }}
            />
          </div>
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
              <SelectItem value='_all'>Tất cả</SelectItem>
              <SelectItem value='true'>Hoạt động</SelectItem>
              <SelectItem value='false'>Không hoạt động</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => router.push('/admin/roles/create')}>
            <Plus className='mr-2 h-4 w-4' />
            Thêm Vai Trò
          </Button>
        </div>

        {/* Table */}
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead>Quyền</TableHead>
                <TableHead>Trạng thái</TableHead>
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
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : roles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='py-12 text-center text-gray-400'
                  >
                    Không tìm thấy vai trò nào.
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => (
                  <TableRow
                    key={role.roleId}
                    className={role.deletedAt ? 'opacity-50' : ''}
                  >
                    <TableCell className='font-mono text-sm'>
                      {role.code}
                    </TableCell>
                    <TableCell className='font-medium'>{role.name}</TableCell>
                    <TableCell className='max-w-xs truncate text-gray-500'>
                      {role.description ?? '—'}
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline'>
                        {role.permissionCount ?? 0} permissions
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={role.isActive ? 'default' : 'secondary'}>
                        {role.isActive ? 'Hoạt động' : 'Không hoạt động'}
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
                          {role.deletedAt ? (
                            <DropdownMenuItem
                              onClick={() => handleRestore(role)}
                            >
                              <RotateCcw className='mr-2 h-4 w-4' />
                              Khôi phục
                            </DropdownMenuItem>
                          ) : (
                            <>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/admin/roles/edit/${role.roleId}`,
                                  )
                                }
                              >
                                Sửa
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className='text-red-600'
                                onClick={() => openDelete(role)}
                              >
                                <Trash2 className='mr-2 h-4 w-4' />
                                Xóa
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
              {pagination.totalItems} vai trò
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
                <MoveRight className='h-4 w-4' />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa Vai Trò?</AlertDialogTitle>
            <AlertDialogDescription>
              Việc xóa vai trò <strong>{deleteTarget?.name}</strong> sẽ chỉ là
              xóa tạm thời. Bạn có thể khôi phục nó sau này.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className='bg-red-600 hover:bg-red-700'
            >
              {deleting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
