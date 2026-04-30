import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';


const moduleTabs = [
    { label: 'User Management', value: 'user-management' },
    { label: 'Product Management', value: 'product-management' },
    { label: 'Order Management', value: 'order-management' },
    { label: 'Inventory Management', value: 'inventory-management' },
    { label: 'Reporting & Analytics', value: 'reporting-analytics' },
];

const customPermissions = [
    { label: 'View Users', value: 'view_users' },
    { label: 'Edit Users', value: 'edit_users' },
    { label: 'Delete Users', value: 'delete_users' },
    { label: 'View Products', value: 'view_products' },
    { label: 'Edit Products', value: 'edit_products' },
    { label: 'Delete Products', value: 'delete_products' },
    { label: 'View Orders', value: 'view_orders' },
    { label: 'Edit Orders', value: 'edit_orders' },
    { label: 'Delete Orders', value: 'delete_orders' },
];

const PermissionForm = () => {
    const [activeTab, setActiveTab] = useState('user-management');
    const [permissionsState, setPermissionsState] = useState<Record<string, boolean>>((): Record<string, boolean> => {
        return customPermissions.reduce((acc, p) => {
            acc[p.value] = false;
            return acc;
        }, {} as Record<string, boolean>);
    });

    const togglePermission = (value: string, next: boolean) => {
        setPermissionsState((prev) => ({ ...prev, [value]: next }));
    };

    const selectAll = (next: boolean) => {
        const updated = { ...permissionsState };
        for (const p of customPermissions) updated[p.value] = next;
        setPermissionsState(updated);
    };

    return (
        <form>

            <div className='flex flex-col lg:flex-row gap-4 w-full'>
                <div className="lg:w-1/3 w-full rounded-lg bg-white p-6">
                    <h3 className='text-lg font-medium mb-4 border-b pb-2'>Module</h3>
                    <div className='lg:hidden'>
                        <Select
                            value={activeTab}
                            onValueChange={setActiveTab}
                        >
                            <SelectTrigger className='w-full'>
                                <SelectValue placeholder='Select module' />
                            </SelectTrigger>
                            <SelectContent>
                                {moduleTabs.map((tab) => (
                                    <SelectItem
                                        key={tab.value}
                                        value={tab.value}
                                    >
                                        {tab.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {/* vertical module list */}
                    <div className='hidden lg:flex lg:flex-col lg:space-y-2'>
                        {moduleTabs.map((tab) => (
                            <button
                                key={tab.value}
                                type='button'
                                onClick={() => setActiveTab(tab.value)}
                                className={`text-left w-full px-4 py-2 rounded ${activeTab === tab.value ? 'bg-[#ff786cff] text-white' : 'bg-white text-gray-600 hover:bg-gray-300'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                </div>

                <div className="lg:w-2/3 w-full rounded-lg bg-white p-6 lg:sticky lg:top-24 self-start">
                    <h3 className='text-lg font-medium mb-4 border-b pb-2'>Custom Permissions</h3>
                    <div className='w-full rounded-lg bg-white p-6'>
                        {/* toggle switches  */}
                        {(() => {
                            const vals = Object.values(permissionsState);
                            const allSelected = vals.length > 0 && vals.every(Boolean);
                            return (
                                <div className='flex items-center justify-between mb-2'>
                                    <span className='text-sm font-medium'>Select All</span>
                                    <Switch
                                        checked={allSelected}
                                        onCheckedChange={(checked) => selectAll(Boolean(checked))}
                                    />
                                </div>
                            );
                        })()}
                        

                        <div className='flex flex-col space-y-2'>
                            {customPermissions.map((perm) => (
                                <div key={perm.value} className='flex items-center justify-between px-4 py-2 rounded'>
                                    <span>{perm.label}</span>
                                    <Switch
                                        checked={!!permissionsState[perm.value]}
                                        onCheckedChange={(checked) => togglePermission(perm.value, Boolean(checked))}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        
        </form>
    );

};

export default PermissionForm;