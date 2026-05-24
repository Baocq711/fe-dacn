'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';
import {
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  UserIcon,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import {
  listRoles,
  listUsersByRole,
  assignRoleToUser,
} from '@/features/role/services/role.service';
import type { Role, RoleUser } from '@/features/role/types/role.types';
import type { PaginationResponse } from '@/features/common/types/api.types';

const UserManagementPage = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [users, setUsers] = useState<RoleUser[]>([]);
  const [pagination, setPagination] = useState<PaginationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  // For view profile dialog
  const [viewUser, setViewUser] = useState<RoleUser | null>(null);

  // For change role dialog
  const [changeRoleUser, setChangeRoleUser] = useState<RoleUser | null>(null);
  const [newRoleId, setNewRoleId] = useState('');
  const [assigningRole, setAssigningRole] = useState(false);

  // Load roles for dropdown
  useEffect(() => {
    listRoles({ limit: 100 })
      .then((res) => setRoles(res.roles ?? []))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : 'Failed to load roles',
        ),
      );
  }, []);

  // Load users when role/page/search changes
  const fetchUsers = useCallback(async () => {
    if (!selectedRoleId) {
      setUsers([]);
      setPagination(null);
      return;
    }
    setLoading(true);
    try {
      const res = await listUsersByRole(selectedRoleId, {
        page,
        limit: 20,
        search: searchQuery.trim() || undefined,
      });
      setUsers(res.users ?? []);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId, page, searchQuery]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleSelect = (roleId: string) => {
    setSelectedRoleId(roleId);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleAssignRole = async () => {
    if (!changeRoleUser || !newRoleId) return;
    setAssigningRole(true);
    try {
      await assignRoleToUser(changeRoleUser.userId, newRoleId);
      toast.success('Role assigned successfully');
      setChangeRoleUser(null);
      setNewRoleId('');
      fetchUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to assign role');
    } finally {
      setAssigningRole(false);
    }
  };

  const selectedRole = roles.find((r) => r.roleId === selectedRoleId);
  const router = useRouter();

  return (
    <div className='container mx-auto px-4 py-6'>
      <div className='rounded-lg bg-white p-6 shadow-md'>
        <div className='mb-4 flex flex-row items-center justify-between'>
          <div className='flex flex-col'>
            <h1 className='text-2xl font-bold'>Quản lý người dùng</h1>
            <p className='text-gray-600'>Xem người dùng theo vai trò.</p>
          </div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/'
                  className='text-gray-500 hover:text-[#ff786cff]'
                >
                  Home
                </BreadcrumbLink>
                &gt;
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href='/admin'
                  className='text-gray-500 hover:text-[#ff786cff]'
                >
                  Admin
                </BreadcrumbLink>
                &gt;
              </BreadcrumbItem>
              <BreadcrumbItem className='text-primary font-semibold'>
                Người dùng
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Filters */}
        <div className='mb-4 flex items-center gap-3'>
          <Select
            value={selectedRoleId}
            onValueChange={handleRoleSelect}
          >
            <SelectTrigger className='w-52'>
              <SelectValue placeholder='Select a role...' />
            </SelectTrigger>
            <SelectContent>
              {roles.map((r) => (
                <SelectItem
                  key={r.roleId}
                  value={r.roleId}
                >
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className='relative flex-1'>
            <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder='Tìm kiếm người dùng...'
              value={searchQuery}
              onChange={handleSearchChange}
              className='pl-10'
              disabled={!selectedRoleId}
            />
          </div>
          <div className='ml-auto'>
            <Button className='bg-[#ff786cff] text-white hover:bg-orange-600'
                    onClick={() => router.push('/admin/users/create')}
            >
              <Plus className='mr-2 h-4 w-4' />
              Tạo người dùng
            </Button>
          </div>
        </div>

        {!selectedRoleId ? (
          <div className='flex flex-col items-center justify-center py-16 text-gray-400'>
            <UserIcon className='mb-3 h-12 w-12 opacity-40' />
            <p className='text-lg'>Vui lòng chọn một vai trò để xem người dùng</p>
          </div>
        ) : loading ? (
          <div className='py-10 text-center text-gray-500'>
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16 text-gray-400'>
            <UserIcon className='mb-3 h-12 w-12 opacity-40' />
            <p className='text-lg'>
              No users found for role {'"' + selectedRole?.name + '"'}
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.userId}>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <Image
                          src={user.avatar || 'https://placehold.co/32x32'}
                          alt={user.name ?? user.email}
                          width={32}
                          height={32}
                          className='h-8 w-8 rounded-full object-cover'
                          unoptimized
                        />
                        <span>{user.name ?? user.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <span className='rounded-xl bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700'>
                        {selectedRole?.name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                            aria-label={`Actions for ${user.name}`}
                          >
                            <MoreVertical className='h-4 w-4 text-gray-600' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align='end'
                          className='whitespace-nowrap'
                        >
                          <DropdownMenuItem onSelect={() => setViewUser(user)}>
                            <UserIcon className='mr-2 h-4 w-4 text-gray-400' />
                            Xem hồ sơ
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() =>
                              router.push(`/admin/users/edit/${user.userId}`)
                            }
                          >
                            <Pencil className='mr-2 h-4 w-4 text-gray-400' />
                            Edit user
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => {
                              setChangeRoleUser(user);
                              setNewRoleId(selectedRoleId);
                            }}
                          >
                            <div className='mr-2 h-4 w-4 text-gray-400' />
                            Thay đổi vai trò
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className='mt-4 flex items-center justify-between text-sm text-gray-600'>
                <span>
                  Page {pagination.currentPage} of {pagination.totalPages} (
                  {pagination.totalItems} total)
                </span>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className='h-4 w-4' />
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= pagination.totalPages}
                  >
                    <ChevronRight className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* View Profile Dialog */}
      <Dialog
        open={!!viewUser}
        onOpenChange={(o: any) => !o && setViewUser(null)}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Hồ sơ người dùng</DialogTitle>
          </DialogHeader>
          {viewUser && (
            <div className='flex flex-col gap-4 p-2'>
              <div className='flex items-center gap-4'>
                <Image
                  src={viewUser.avatar || 'https://placehold.co/64x64'}
                  alt={viewUser.name ?? viewUser.email}
                  width={64}
                  height={64}
                  className='h-16 w-16 rounded-full object-cover'
                  unoptimized
                />
                <div>
                  <p className='text-lg font-bold'>
                    {viewUser.name ?? viewUser.email}
                  </p>
                  <p className='text-sm text-gray-500'>{viewUser.email}</p>
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3 text-sm'>
                <div>
                  <span className='text-gray-500'>Vai trò</span>
                  <p className='font-medium'>{selectedRole?.name ?? '—'}</p>
                </div>
                {viewUser.createdAt && (
                  <div>
                    <span className='text-gray-500'>Tham gia vào</span>
                    <p className='font-medium'>
                      {new Date(viewUser.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Change Role Dialog */}
      <Dialog
        open={!!changeRoleUser}
        onOpenChange={(o: any) => !o && setChangeRoleUser(null)}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Thay đổi vai trò</DialogTitle>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <p className='text-sm text-gray-600'>
              Gán một vai trò mới cho <strong>{changeRoleUser?.name}</strong>:
            </p>
            <Select
              value={newRoleId}
              onValueChange={setNewRoleId}
            >
              <SelectTrigger>
                <SelectValue placeholder='Select role...' />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem
                    key={r.roleId}
                    value={r.roleId}
                  >
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className='flex justify-end gap-2'>
              <Button
                variant='outline'
                onClick={() => setChangeRoleUser(null)}
              >
                Hủy
              </Button>
              <Button
                className='bg-[#ff786cff] text-white hover:bg-orange-600'
                onClick={handleAssignRole}
                disabled={assigningRole || !newRoleId}
              >
                {assigningRole ? 'Đang gán...' : 'Gán vai trò'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagementPage;
