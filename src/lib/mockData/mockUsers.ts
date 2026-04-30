export const userData = [
    {
        id: 1,
        password: 'admin123',
        img: 'https://randomuser.me/api/portraits/men/1.jpg',
        name: 'John Doe',
        email: 'john.doe@example.com',
        employeeId: 'E12345',
        role: 'Admin',
        phone: '555-1234',
        status: 'Active',
        dateCreated: '2024-01-15',
        startDate: '2024-01-20',
        endDate: '',
        department: 'IT',
        manager: 'Jane Smith',
        activityLogs: [
            {
                lastLogin: '2024-06-01 09:00:00',
                device: 'Firefox on macOS'
            },
            {
                lastLogin: '2024-05-30 14:45:00',
                device: 'Safari on iPhone'
            }
        ],
        note: 'John is a senior admin with full access to the system. Last login was from a new device.'
    },
    {
        id: 2,
        password: 'password123',
        img: 'https://randomuser.me/api/portraits/women/2.jpg',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        employeeId: 'E54321',
        role: 'Sales',
        status: 'Inactive',
        phone: '555-5678',
        dateCreated: '2024-02-20',
        startDate: '2024-02-25',
        endDate: '2024-03-10',
        department: 'Sales',
        manager: 'John Doe',
        activityLogs: [
            {
                lastLogin: '2024-06-01 10:30:00',
                device: 'Chrome on Windows 10',
            },
        ],
        note: 'Jane has been on leave for personal reasons. Expected to return on March 10th.'
    },
];

export function getUserById(id: string | number) {
    return userData.find(u => String(u.id) === String(id)) ?? null;
}
