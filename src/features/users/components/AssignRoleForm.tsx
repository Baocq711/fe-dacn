import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";


const roles = [
    { id: 1, name: 'Sales Associate', userCount: 10, permissions: ['read', 'write'], createdAt: '2023-01-01' },
    { id: 2, name: 'Admin', userCount: 25, permissions: ['read', 'write', 'delete'], createdAt: '2023-02-15' },
    { id: 3, name: 'Accountant', userCount: 5, permissions: ['read'], createdAt: '2023-03-10' },
];


const AssignRoleForm = () => {
    const defaultRole = String(roles[0]?.id ?? '');

    return (
        <div className='p-4 bg-white rounded-lg shadow-sm'>
            <h2 className='text-xl font-bold mb-4 '>Assign Role</h2>
            <p className='text-gray-600 mb-4'>
                Assign the user to a role.
            </p>
            {/* Role selection */}
            <RadioGroup defaultValue={defaultRole}>
                <Table className="w-full">
                    <TableHeader className="font-semibold text-md">
                        <TableRow>
                            <TableHead>Role Name</TableHead>
                            <TableHead>Number of Users</TableHead>
                            <TableHead>Permissions</TableHead>
                            <TableHead>Creation Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roles.map((role) => (
                            <TableRow key={role.id}>
                                <TableCell>
                                    <div className='flex items-center gap-2'>
                                        <RadioGroupItem value={String(role.id)} id={`role-${role.id}`} />
                                        <label htmlFor={`role-${role.id}`}>{role.name}</label>
                                    </div>
                                </TableCell>
                                <TableCell>{role.userCount}</TableCell>
                                <TableCell>
                                    {(() => {
                                                const maxVisible = 2;
                                                const visible = role.permissions.slice(0, maxVisible);
                                                const remaining = role.permissions.length - visible.length;
                                                return (
                                                            <>
                                                                <span>{visible.join(', ')}</span>
                                                                    {remaining > 0 && (
                                                                <span className='ml-2 text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-xl'>
                                                                    +{remaining}
                                                                </span>
                                                                    )}
                                                            </>
                                                );
                                            })()}
                                </TableCell>
                                <TableCell>{role.createdAt}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </RadioGroup>
        </div>

    );
};

export default AssignRoleForm;