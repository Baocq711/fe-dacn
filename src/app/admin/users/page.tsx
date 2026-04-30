'use client';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { Edit2Icon, FilterIcon, MoreVertical, PlusIcon, Search, Trash2Icon, UserIcon } from "lucide-react";
import React from "react";
import { userData } from '@/lib/mockData/mockUsers';
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
} from "@/components/ui/breadcrumb";
// userData is now imported from src/lib/mockUsers


const UserManagementPage = () => {
    const [openReview, setOpenReview] = React.useState(false);
    const [selectedRole, setSelectedRole] = React.useState<number | null>(null);
    const router = useRouter();

    const [filters, setFilters] = React.useState({ role: null as string | null, status: null as string | null, query: '', dateFrom: '', dateTo: '' });

    const roles = React.useMemo(() => Array.from(new Set(userData.map(u => u.role))), []);
    const statuses = React.useMemo(() => Array.from(new Set(userData.map(u => u.status))), []);
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
    const selectedUser = React.useMemo(
        () => userData.find((u) => u.id === selectedRole),
        [selectedRole],
    );
    const filteredUsers = React.useMemo(() => {
        return userData.filter(u => {
            if (filters.role && u.role !== filters.role) return false;
            if (filters.status && u.status !== filters.status) return false;
            if (filters.query) {
                const q = filters.query.toLowerCase();
                if (!(`${u.name} ${u.employeeId}`.toLowerCase().includes(q))) return false;
            }
            if (filters.dateFrom && new Date(u.dateCreated) < new Date(filters.dateFrom)) return false;
            if (filters.dateTo && new Date(u.dateCreated) > new Date(filters.dateTo)) return false;
            return true;
        });
    }, [filters]);


    return (
        <div className='container mx-auto px-4 py-6'>
            <div className='bg-white rounded-lg shadow-md p-6'>
                <div className='flex flex-col lg:flex-row gap-6'>
                    <div className='flex flex-row items-center justify-between mb-1 w-full'>
                        <div className='flex flex-col'>
                            <h1 className='text-2xl font-bold '>User Management</h1>
                            <p className='text-gray-600 mb-4'>
                                Manage user accounts.
                            </p>
                        </div>
                                
                        <div className='flex items-center gap-2 justify-end items-end'>
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/" className='text-gray-500 hover:text-[#ff786cff] hover:underline'>
                                            Home
                                        </BreadcrumbLink>
                                        &gt;
                                    </BreadcrumbItem>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/admin" className='text-gray-500 hover:text-[#ff786cff] hover:underline'>
                                            Admin
                                        </BreadcrumbLink>
                                        &gt;
                                    </BreadcrumbItem>
                                    <BreadcrumbItem className='text-primary font-semibold'>User Management</BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </div>
                    
                </div>
                <div className="flex items-center gap-3 mb-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search users..."
                            value={filters.query}
                            onChange={(e) =>
                                setFilters((f) => ({ ...f, query: e.target.value }))
                            }
                            className="w-full py-2 px-3 pl-10 focus-visible:ring-[#ff786cff] text-sm"
                        />
                    </div>

                    {/* Filter */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Filter users"
                            className="shrink-0 bg-white border border-gray-300 rounded-md
                            hover:bg-gray-100 transition-colors"
                        >
                            <FilterIcon className="h-4 w-4 text-gray-600" />
                        </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem className="pointer-events-none opacity-70 font-medium">
                            Roles
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={() => setFilters((f) => ({ ...f, role: null }))}
                        >
                            All Roles
                        </DropdownMenuItem>

                        {roles.map((r) => (
                            <DropdownMenuItem
                            key={r}
                            onSelect={() => setFilters((f) => ({ ...f, role: r }))}
                            >
                            {r}
                            </DropdownMenuItem>
                        ))}

                        <div className="border-t my-1" />

                        <DropdownMenuItem className="pointer-events-none opacity-70 font-medium">
                            Status
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={() => setFilters((f) => ({ ...f, status: null }))}
                        >
                            All Statuses
                        </DropdownMenuItem>

                        {statuses.map((s) => (
                            <DropdownMenuItem
                            key={s}
                            onSelect={() => setFilters((f) => ({ ...f, status: s }))}
                            >
                            {s}
                            </DropdownMenuItem>
                        ))}

                        <div className="border-t my-1" />

                        <DropdownMenuItem
                            onSelect={() =>
                            setFilters({
                                role: null,
                                status: null,
                                query: "",
                                dateFrom: "",
                                dateTo: "",
                            })
                            }
                        >
                            Clear filters
                        </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Add User */}
                    <Button
                        variant="default"
                        size="sm"
                        className="shrink-0 bg-[#ff786cff] text-white hover:bg-[#e66a5fff]"
                        onClick={() => router.push("/admin/users/create")}
                    >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add User
                    </Button>
                    </div>
                <div>
                    <Table className='w-full'>
                        
                        <TableHeader className="border-b ">
                            <TableRow>
                                <TableHead className="w-[1px]">
                                    <Checkbox
                                        checked={
                                            filteredUsers.length > 0 &&
                                            filteredUsers.every(u => selectedIds.includes(u.id))
                                        }
                                        onCheckedChange={(checked) =>
                                            setSelectedIds(
                                                checked === true
                                                    ? filteredUsers.map(u => u.id)
                                                    : []
                                            )
                                        }
                                    />
                                </TableHead>

                                <TableHead>Name</TableHead>
                                <TableHead>EmployeeID</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Date Created</TableHead>
                                <TableHead>Actions</TableHead>

                            </TableRow>
                            
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.map((user) => (
                                <TableRow key={user.id} className='hover:bg-gray-50 cursor-pointer'>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(user.id)}
                                            onClick={(e) => e.stopPropagation()}
                                            onCheckedChange={(checked) =>
                                                setSelectedIds(prev =>
                                                    checked === true
                                                        ? [...prev, user.id]
                                                        : prev.filter(id => id !== user.id)
                                                )
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex items-center'>
                                            <Image
                                                src={user.img}
                                                alt={user.name}
                                                width={32}
                                                height={32}
                                                className='w-8 h-8 rounded-full mr-2 object-cover'
                                            />
                                            {user.name}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className='bg-gray-100 text-gray-800 px-2 py-1 rounded-xl text-xs font-medium'>
                                        {user.employeeId}
                                        </span>
                                    </TableCell>
                                    <TableCell>{user.role}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            <span className={`h-2 w-2 rounded-full inline-block mr-2 ${user.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                            {user.status}
                                        </span>
                                        </TableCell>
                                    <TableCell>
                                        {user.dateCreated}
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex items-center'>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant='ghost' size='icon' aria-label={`Actions for ${user.name}`} onClick={(e) => e.stopPropagation()}>
                                                        <MoreVertical className='h-4 w-4 text-gray-600' />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align='end'>
                                                    <DropdownMenuItem onSelect={() => {
                                                        setSelectedRole(user.id);
                                                        setOpenReview(true);
                                                    }}>
                                                        <UserIcon className='mr-1 h-4 w-4 text-gray-400' />
                                                        View profile
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onSelect={() => {
                                                        router.push(`/admin/users/edit/${user.id}`);
                                                    }}>
                                                        <Edit2Icon className='mr-1 h-4 w-4 text-gray-400' />
                                                        Edit employee
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onSelect={() => {/* TODO: delete handler */}} className='text-red-500'>
                                                        <Trash2Icon className='mr-1 h-4 w-4 text-gray-400' />
                                                        Delete employee
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                        
                                    </TableCell>
                                </TableRow>
                            ))}
                            <Dialog open={openReview} onOpenChange={setOpenReview}>
                                <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-3xl'>
                                    <DialogHeader >
                                        <DialogTitle className="text-xl font-semibold">User Details</DialogTitle>
                                    </DialogHeader>
                                    <div className='p-4'>
                                        <div className='flex items-center gap-4 mb-6'>
                                            <Image
                                                src={selectedUser?.img || 'https://randomuser.me/api/portraits/men/1.jpg'}
                                                alt={selectedUser?.name || 'User avatar'}
                                                width={64}
                                                height={64}
                                                className='w-16 h-16 rounded-full mb-4 object-cover'
                                            />
                                            <div className='flex flex-col'>
                                                <h2 className='text-xl font-bold'>{userData.find(u => u.id === selectedRole)?.name}</h2>
                                                <p className='text-gray-600'>{userData.find(u => u.id === selectedRole)?.email}</p>
                                                
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${userData.find(u => u.id === selectedRole)?.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {userData.find(u => u.id === selectedRole)?.status}
                                            </span>

                                        </div>
                                        <div className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4'>
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Employee ID</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.employeeId}</p>
                                            </div>
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Role</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.role}</p>
                                            </div>
                                        </div>
                                        
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Phone</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.phone}</p>

                                            </div>
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Email</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.email}</p>
                                            </div>
                                        </div>
                                        {/* <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Department</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.department}</p>
                                            </div>
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Manager</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.manager}</p>
                                            </div>
                                        </div> */}
                         
                                        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>Start Date</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.startDate}</p>
                                            </div>
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2'>End Date</h3>
                                                <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.endDate || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="mt-6 border-t">
                                            <div className="flex flex-col">
                                                <h3 className='text-lg font-semibold mb-2 mt-6'>Recent Activity Logs</h3>
                                                {userData.find(u => u.id === selectedRole)?.activityLogs.map((log, idx) => (
                                                    <div key={idx} className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 mb-4'>
                                                        <div className='flex flex-col gap-2  text-md text-gray-600'>
                                                            <span className='font-medium'>Last Login:</span>
                                                            <span>{log.lastLogin}</span>
                                                        </div>
                                                        <div className='flex flex-col gap-2 text-md text-gray-600'>
                                                            <span className='font-medium'>Device:</span>
                                                            <span>{log.device}</span>
                                                        </div>

                                                    </div>
                                                ))}

                                                
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className='text-lg font-semibold mb-2 mt-6'>Note</h3>
                                            <p className='text-gray-700'>{userData.find(u => u.id === selectedRole)?.note || 'No additional notes.'}</p>
                                        </div>
                                        <div className='flex justify-end'>
                                            <Button variant='outline' size='sm' className='bg-white border-gray-300 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors mt-6'
                                                onClick={() => setOpenReview(false)}
                                            >
                                                Close
                                            </Button>
                                            <Button variant='default' size='sm' className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90 transition-colors mt-6 ml-2'
                                                onClick={() => {
                                                    setOpenReview(false);
                                                    router.push(`/admin/user/edit/${selectedRole}`);
                                                }}
                                            >
                                                Edit User
                                            </Button>
                                        </div>

                                    </div>
                                </DialogContent>
                            </Dialog>

                        </TableBody>

                    </Table>

                </div>
                <div></div>
            </div>
            
        </div>
    );

};

export default UserManagementPage;