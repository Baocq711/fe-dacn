
const departmentData = [
    {
        id: 1,
        name: 'Human Resources',
        manager: 'Alice Johnson',
        description: 'Responsible for managing employee relations, recruitment, and organizational development.',
    },
    {
        id: 2,
        name: 'Finance',
        manager: 'Bob Smith',
        description: 'Handles budgeting, financial planning, and accounting for the organization.',
    },
    {
        id: 3,
        name: 'Information Technology',
        manager: 'Charlie Brown',
        description: 'Manages the organization’s technology infrastructure and support services.',
    },
    {
        id: 4,
        name: 'Marketing',
        manager: 'Diana Prince',
        description: 'Focuses on promoting the organization’s products and services to customers.',
    },
    {
        id: 5,
        name: 'Sales',
        manager: 'Ethan Hunt',
        description: 'Responsible for generating revenue through customer acquisition and retention.',
    },
];

export default departmentData;

export function getDepartmentById(id: string | number) {
    return departmentData.find(d => String(d.id) === String(id)) ?? null;
};