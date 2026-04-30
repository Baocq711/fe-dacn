


const roleData = [
  {
    id: '1',
    name: 'Admin',
    description: 'Full access to all resources and permissions.',
    permissionList: ['manage_users', 'manage_content', 'manage_settings'],
    assignedUsers: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Jane Smith', email: 'jane.smith@example.com', assignedDate: '2024-01-20' }
        ],
    status: 'active',
    createdDate: '2024-01-01',
    modifiedDate: '2024-01-15',
  },
  {
    id: '2',
    name: 'Editor',
    description: 'Can edit content but cannot manage users or settings.',
    permissionList: ['edit_content', 'publish_content'],
    assignedUsers: [
            { id: 3, img: 'https://randomuser.me/api/portraits/men/3.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },
            { id: 4, img: 'https://randomuser.me/api/portraits/women/4.jpg', name: 'Bob Smith', email: 'bob.smith@example.com', assignedDate: '2024-01-20' }
        ],
    status: 'active',
    createdDate: '2024-01-01',
    modifiedDate: '2024-01-15',

  },
  {
    id: '3',
    name: 'Viewer',
    description: 'Read-only access to view content.',
    permissionList: ['view_content'],

    assignedUsers: [
            { id: 5, img: 'https://randomuser.me/api/portraits/men/5.jpg', name: 'Charlie Brown', email: 'charlie.brown@example.com' },
            { id: 6, img: 'https://randomuser.me/api/portraits/women/6.jpg', name: 'Diana Prince', email: 'diana.prince@example.com', assignedDate: '2024-01-20' }
        ],
    status: 'inactive',
    createdDate: '2024-01-01',
    modifiedDate: '2024-01-15',
  },
];

export default roleData;