"use client";

import Image from 'next/image';
import { useState } from 'react';
import React from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Filter, FilterIcon, MoreVertical, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogFooter } from '@/components/ui/dialog';
import ReviewDetails from '@/features/role/components/ReviewDetails';
import { useRouter, } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import roleData from '@/lib/mockData/mockRole';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";

const columns = [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    { key: 'permissionList', label: 'Permissions' },
    { key: 'assignedUsers', label: 'Number of Users' },
    { key: 'status', label: 'Status' },

];

const tabs = [
  { key: 'all', label: 'All Roles' },
  { key: 'permissions', label: 'Permissions' },
];

// const roleData = [
//   {
//     id: 1,
//     name: 'Admin',
//     description:
//       'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce malesuada erat dui, nec congue ligula fringilla venenatis. Duis vitae porttitor neque, et porttitor sapien. Aliquam molestie, tellus venenatis viverra rhoncus, ante felis aliquam velit, in fringilla dolor metus at nunc. Ut ac augue at risus scelerisque iaculis vitae eu ligula. Curabitur luctus ullamcorper porttitor. Cras sit amet arcu metus. Etiam dictum, dolor et condimentum laoreet, ipsum metus tristique ligula, dapibus finibus arcu massa quis dolor. Etiam egestas fringilla augue, id hendrerit tellus fringilla in. Cras vehicula massa arcu, at iaculis dolor sodales vel. Pellentesque aliquet volutpat quam eu facilisis. Morbi sapien nisi, bibendum quis enim id, tincidunt sollicitudin massa.',
//     permissions: ['manage_users', 'manage_roles', 'view_reports'],
//     assignedUsers: [
//       {
//         id: 1,
//         img: '/path/to/john-doe.jpg',
//         name: 'John Doe',
//         email: 'john.doe@example.com',
//       },
//       {
//         id: 2,
//         img: '/path/to/jane-smith.jpg',
//         name: 'Jane Smith',
//         email: 'jane.smith@example.com',
//         assignedDate: '2024-01-20',
//       },
//     ],
//   },
//   {
//     id: 2,
//     name: 'Editor',
//     description: 'Can edit content but has limited access to admin features',
//     permissions: ['edit_content', 'view_reports'],
//     assignedUsers: [
//       {
//         id: 3,
//         img: '/path/to/alice.jpg',
//         name: 'Alice Johnson',
//         email: 'alice.johnson@example.com',
//       },
//       {
//         id: 4,
//         img: '/path/to/bob.jpg',
//         name: 'Bob Smith',
//         email: 'bob.smith@example.com',
//         assignedDate: '2024-01-20',
//       },
//     ],
//   },
//   {
//     id: 3,
//     name: 'Viewer',
//     description: 'Can only view content and reports, no editing permissions',
//     permissions: ['view_content', 'view_reports'],
//     assignedUsers: [],
//   },
// ];

// const permissionData = [
//     { id: 1, name: 'manage_users', description: 'Can create, edit, and delete users' },
//     { id: 2, name: 'manage_roles', description: 'Can create, edit, and delete roles' },
//     { id: 3, name: 'view_reports', description: 'Can view sales and user reports' },
//     { id: 4, name: 'edit_content', description: 'Can edit website content but not manage users or roles' },
//     { id: 5, name: 'view_content', description: 'Can view website content but cannot edit or manage users/roles' },
// ];

const RoleManagementPage = () => {
    const [active, setActive] = useState<string>(tabs[0].key);
    const [openReview, setOpenReview] = useState(false);
    const [selectedRole, setSelectedRole] = useState<string>();
    const router = useRouter();
    const [sortBy, setSortBy] = useState('id_asc');
    const [filters, setFilters] = useState({
        role: '',
        status: '',
        query: '',
        dateFrom: '',
        dateTo: '',
    });
    const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
    const filteredRoles = React.useMemo(() => {
            return roleData.filter(u => {
                if (filters.role && u.name !== filters.role) return false;
                if (filters.status && u.status !== filters.status) return false;
                if (filters.query) {
                    const q = filters.query.toLowerCase();
                    if (!u.name.toLowerCase().includes(q) && !u.description.toLowerCase().includes(q)) {
                        return false;
                    }
                }
                if (filters.dateFrom && new Date(u.createdDate) < new Date(filters.dateFrom)) return false;
                if (filters.dateTo && new Date(u.modifiedDate) > new Date(filters.dateTo)) return false;
                return true;
            });
        }, [filters]);
    const sortedRoles = [...filteredRoles].sort((a, b) => {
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
        

    return (
        <div className='container mx-auto px-4 py-6'>
            <div className='flex flex-col lg:flex-row gap-6'>

                <div className='flex-1'>
                    <div className='bg-white rounded-lg shadow-md p-6'>
                        <div className='flex items-center justify-between mb-4'>
                            <div className="flex items-start justify-between w-full mb-4">
                                {/* Left */}
                                <div>
                                    <h1 className="text-2xl font-bold">Role Management</h1>
                                    <p className="text-gray-600">
                                    Manage user roles and their associated permissions.
                                    </p>
                                </div>

                                {/* Right */}
                                <Breadcrumb>
                                    <BreadcrumbList className="flex items-center gap-1">
                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                        href="/"
                                        className="text-gray-500 hover:text-[#ff786cff] hover:underline"
                                        >
                                        Home
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>

                                    <span>&gt;</span>

                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                        href="/admin"
                                        className="text-gray-500 hover:text-[#ff786cff] hover:underline"
                                        >
                                        Admin
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>

                                    <span>&gt;</span>

                                    <BreadcrumbItem className="text-primary font-semibold">
                                        Role Management
                                    </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>
                                </div>
                            
                            
                        </div>
                        <div className="flex items-center gap-3 w-full">
                            {/* Search */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    type='text'
                                    placeholder='Search roles...'
                                    className='w-full border rounded-md py-2 px-3 pl-10 focus:outline-none focus:ring-2 focus:ring-[#ff786cff] focus:border-transparent text-sm'
                                />
                            </div>

                            {/* Filter */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Filter roles"
                                    className="shrink-0 bg-white border border-gray-300 rounded-md hover:bg-gray-200"
                                >
                                    <FilterIcon className="h-4 w-4 text-gray-600" />
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => setActive('all')}>
                                    All Roles
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => setActive('permissions')}>
                                    By Permissions
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Button */}
                            <Button
                                onClick={() => router.push('/admin/roles/create')}
                                className="shrink-0 bg-[#ff786cff] text-white hover:bg-[#e66a5fff]"
                            >
                                Create Role
                            </Button>
                            </div>
                        {/* Horizontal toggle tabs (outside of <main>) */}
                        {/* <div className='mb-4'>
                            <div className='flex gap-2 bg-gray-50 rounded-md p-1 inline-flex'>
                                {tabs.map((t) => (
                                    <button
                                        key={t.key}
                                        onClick={() => setActive(t.key)}
                                        aria-pressed={active === t.key}
                                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none ${
                                            active === t.key
                                                ? 'bg-white shadow text-gray-900'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div> */}
                        {/* Tab content */}
                        <div>
                            {active === 'all' && (
                                <div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[1px]">
                                                    <Input
                                                        type="checkbox"
                                                        checked={
                                                                    filteredRoles.length > 0 &&
                                                                    filteredRoles.every(r => selectedIds.includes(r.id))
                                                                }
                                                        onChange={(e) =>
                                                                    setSelectedIds(
                                                                        e.target.checked
                                                                            ? filteredRoles.map(r => r.id)
                                                                            : []
                                                                    )
                                                                }
                                                        className="cursor-pointer accent-orange-600"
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
                                                                        <ArrowUpDown className='h-3 w-3' />
                                                                        </div>
                                                                    </TableHead>
                                                                    ))}
                                                <TableHead>
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                                {sortedRoles.map((role) => (
                                                <TableRow
                                                    key={role.id}
                                                    className='mt-1 hover:bg-gray-50 cursor-pointer h-14'
                                                    onClick={() => {
                                                        setSelectedRole(role.id);
                                                        setOpenReview(true);
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Input
                                                            type="checkbox"
                                                            checked={selectedIds.includes(role.id)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            onChange={(e) =>
                                                                    setSelectedIds(prev =>
                                                                        e.target.checked
                                                                        ? [...prev, role.id]
                                                                        : prev.filter(id => id !== role.id)
                                                                    )
                                                                }
                                                            className="cursor-pointer accent-orange-600"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        {role.name}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div
                                                            className='max-w-md truncate'
                                                            title={role.description}
                                                        >
                                                            {role.description}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {(() => {
                                                            const maxVisible = 2;
                                                            const visible = role.permissionList.slice(0, maxVisible);
                                                            const remaining = role.permissionList.length - visible.length;
                                                            return (
                                                                <>
                                                                    <span>{visible.join(', ')}</span>
                                                                    {remaining > 0 && (
                                                                        <span className='ml-2 text-sm text-gray-500'>+{remaining} role</span>
                                                                    )}
                                                                </>
                                                            );
                                                        })()}
                                                    </TableCell>
                                                    <TableCell>
                                                        {role.assignedUsers.length}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Switch
                                                            checked={role.status === 'active'}
                                                            onCheckedChange={(checked) => {
                                                                // TODO: Implement status update handler
                                                            }}
                                                        />
                                                    </TableCell>

                                                    <TableCell>
                                                        <div className='flex items-center'>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant='ghost' size='icon' aria-label={`Actions for ${role.name}`} onClick={(e) => e.stopPropagation()}>
                                                                        <MoreVertical className='h-4 w-4 text-gray-600' />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align='end'>
                                                                    <DropdownMenuItem onSelect={() => {
                                                                        setSelectedRole(role.id);
                                                                        setOpenReview(true);
                                                                    }}>
                                                                        View
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onSelect={() => {
                                                                        router.push(`/admin/roles/edit/${role.id}`);
                                                                    }}>
                                                                        Edit
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onSelect={() => {/* TODO: delete handler */}} className='text-red-500'>
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            
                                        
                                        </TableBody>
                                    </Table>
                                </div>
                            )}

                            {/* Review dialog */}
                            <Dialog open={openReview} onOpenChange={setOpenReview}>
                                <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-3xl'>
                                    <DialogHeader>
                                        <DialogTitle>Role Details</DialogTitle>
                                    </DialogHeader>
                                    <div className='lg:flex-row flex flex-col gap-6 w-full'>
                                        <div className='w-full lg:w-1/2 rounded-lg bg-white p-6'>
                                            <div className='flex flex-col gap-4 h-full'>
                                                <div className='flex items-start justify-between w-full border-b'>
                                                    <div>
                                                        <h2 className='text-lg font-semibold mb-2'>
                                                            {roleData.find((r) => r.id === selectedRole)?.name}
                                                        </h2>
                                                        <p className='text-md text-muted-foreground mb-6'>
                                                            <span className='font-medium'>Description:</span> {roleData.find((r) => r.id === selectedRole)?.description}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className='flex flex-col'>
                                                    <h2 className='text-md font-medium mt-6 mb-2'>Assigned Users</h2>
                                                    <Table>
                                                            <TableHeader>
                                                                <TableRow>
                                                                    <TableHead>User</TableHead>
                                                                    <TableHead>Assigned Date</TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {roleData.find((r) => r.id === selectedRole)?.assignedUsers.map((user) => (
                                                                    <TableRow key={user.id}>
                                                                        <TableCell>
                                                                            <div className='flex items-center gap-3'>
                                                                                <Image
                                                                                    src={user.img || '/placeholder-product.png'}
                                                                                    alt={user.name}
                                                                                    width={32}
                                                                                    height={32}
                                                                                    className='h-8 w-8 mr-2 rounded-full'
                                                                                    unoptimized
                                                                                />
                                                                                <p className='font-medium text-sm'>{user.name}</p>
                                                                            </div>
                                                                        </TableCell>
                                                                        
                                                                        <TableCell>
                                                                            <p className='text-sm text-muted-foreground'>{user.assignedDate}</p>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                ))}
                                                                
                                                            </TableBody>
                                                    </Table>
                                                </div>
                                            </div>
                                            
                                        </div>
                                        <div className='w-full lg:w-1/2 rounded-lg bg-white p-6'>
                                            <div className='flex items-start justify-between w-full border-b mb-6'>
                                                <h3 className='font-semibold text-md mb-4'>Role Permissions</h3>
                                                
                                            </div>
                                            <PermissionList permissions={roleData.find((r) => r.id === selectedRole)?.permissionList || []} />

                                        </div>

                                    </div>
                                    <DialogFooter>
                                        <Button onClick={() => setOpenReview(false)} className='bg-white text-black border hover:bg-gray-200 transition-colors'>
                                            Close
                                        </Button>
                                        <Button onClick={() => router.push(`/admin/role/edit/${selectedRole}`)} className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90 transition-colors'>
                                            Edit Role
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            

                            {/* {active === 'permissions' && (
                                <div>
                                    <Table>
                                        <TableHeader>
                                            <TableHead>
                                                Name
                                            </TableHead>
                                            <TableHead>
                                                Description
                                            </TableHead>
                                            <TableHead>
                                                Actions
                                            </TableHead>
                                        </TableHeader>
                                        <TableBody>
                                                {permissionData.map((perm) => (
                                                <TableRow 
                                                    key={perm.id}
                                                    className='mt-1 hover:bg-gray-50 cursor-pointer h-14'
                                                >
                                                    <TableHead>
                                                        {perm.name}
                                                    </TableHead>
                                                    <TableHead>
                                                        <div className='max-w-md truncate' title={perm.description}>
                                                            {perm.description}
                                                        </div>
                                                        
                                                    </TableHead>
                                                    <TableHead>
                                                        <div className='flex items-center'>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant='ghost' size='icon' aria-label={`Actions for ${perm.name}`} onClick={(e) => e.stopPropagation()}>
                                                                        <MoreVertical className='h-4 w-4 text-gray-600' />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align='end'>
                                                                    <DropdownMenuItem onSelect={() => {}}>
                                                                        Edit
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onSelect={() => {}} className='text-red-500'>
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    </TableHead>
                                                </TableRow>
                                            ))}
                                            
                                        
                                        </TableBody>
                                    </Table>
                                </div>
                            )} */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoleManagementPage;


function PermissionList({ permissions }: { permissions: string[] }) {
    const [state, setState] = useState<Record<string, boolean>>(() =>
        permissions.reduce((acc, p) => {
            acc[p] = true;
            return acc;
        }, {} as Record<string, boolean>)
    );

    const toggle = (key: string, next: boolean) => {
        setState((s) => ({ ...s, [key]: next }));
    };

    return (
        <div className='flex flex-col gap-2'>
            {permissions.map((perm) => (
                <div key={perm} className='flex items-center justify-between  '>
                    <span className='text-md text-gray-700'>{perm}</span>
                    <Switch checked={!!state[perm]} onCheckedChange={(c) => toggle(perm, Boolean(c))} />
                </div>
            ))}
        </div>
    );
}
