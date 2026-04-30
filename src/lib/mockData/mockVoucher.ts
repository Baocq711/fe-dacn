
const voucherList = [
    {
        id: 1,
        code: 'SUMMER20',
        description: 'Get 20% off on summer collection',
        type: 'Percentage',
        discountValue: 20,
        validFrom: '2024-06-01',
        validTo: '2024-08-31',
        minOrder: 50,
        status: 'active',
        usageHistory: [
            { id: 1, user: 'John Doe', date: '2024-06-10', orderId: 'ORD12345' },
            { id: 2, user: 'Jane Smith', date: '2024-06-15', orderId: 'ORD12346' },
            { id: 3, user: 'Alice Johnson', date: '2024-06-20', orderId: 'ORD12347' },
            { id: 4, user: 'Bob Brown', date: '2024-06-25', orderId: 'ORD12348' },
            { id: 5, user: 'Charlie Wilson', date: '2024-06-30', orderId: 'ORD12349' },
            { id: 6, user: 'David Lee', date: '2024-07-05', orderId: 'ORD12350' },
        ],
        userUsed: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Jane Smith', email: 'jane.smith@example.com' },
            { id: 3, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },
            { id: 4, img: 'https://randomuser.me/api/portraits/men/2.jpg', name: 'Bob Brown', email: 'bob.brown@example.com' },
            { id: 5, img: 'https://randomuser.me/api/portraits/men/3.jpg', name: 'Charlie Wilson', email: 'charlie.wilson@example.com' },
            { id: 6, img: 'https://randomuser.me/api/portraits/men/4.jpg', name: 'David Lee', email: 'david.lee@example.com' },

        ],
        analytics: {
            totalRedemptions: 150,
            totalDiscountGiven: 3000,
            redemptionTrends: [
                { date: '2024-06-01', count: 5 },
                { date: '2024-06-02', count: 10 },
                { date: '2024-06-03', count: 15 },
                { date: '2024-06-04', count: 20 },
                { date: '2024-06-05', count: 25 },
                { date: '2024-06-06', count: 30 },
                { date: '2024-06-07', count: 45 },
            ],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
            { id: 2, action: 'Activated', date: '2024-06-01', user: 'Admin' },
            { id: 3, action: 'Updated description', date: '2024-06-10', user: 'Admin' },
        ],

    },
    {
        id: 2,
        code: 'FREESHIP',
        description: 'Free shipping on orders over $50',
        type: 'Free Shipping',
        discountValue: null,
        validFrom: '2024-06-15',
        validTo: '2024-12-31',
        minOrder: 50,

        status: 'active',
        usageHistory: [],
        userUsed: [],
        analytics: {
            totalRedemptions: 0,
            totalDiscountGiven: 0,
            redemptionTrends: [],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
    {
        id: 3,
        code: 'WELCOME10',
        description: '10% off for new customers',
        type: 'Percentage',
        discountValue: 10,
        validFrom: '2024-01-01',
        validTo: '2024-12-31',
        minOrder: 0,
        status: 'inactive',
        usageHistory: [],
        userUsed: [],
        analytics: {
            totalRedemptions: 0,
            totalDiscountGiven: 0,
            redemptionTrends: [],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],

    },
    {
        id: 4,
        code: 'BUY1GET1',
        description: 'Buy one get one free on select items',
        type: 'Buy One Get One',
        discountValue: null,
        validFrom: '2024-07-01',
        validTo: '2024-07-31',
        minOrder: 0,
        status: 'active',
        usageHistory: [
            { id: 1, user: 'John Doe', date: '2024-07-05', orderId: 'ORD12348' },
            { id: 2, user: 'Jane Smith', date: '2024-07-10', orderId: 'ORD12349' },
            { id: 3, user: 'Alice Johnson', date: '2024-07-15', orderId: 'ORD12350' },
        ],
        userUsed: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Jane Smith', email: 'jane.smith@example.com' },
            { id: 3, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },
        ],
        analytics: {
            totalRedemptions: 75,
            totalDiscountGiven: 1500,
            redemptionTrends: [
                { date: '2024-07-01', count: 10 },
                { date: '2024-07-02', count: 15 },
                { date: '2024-07-03', count: 20 },
                { date: '2024-07-04', count: 30 },
                { date: '2024-07-05', count: 40 },
            ],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
    {
        id: 5,
        code: 'HOLIDAY15',
        description: '15% off during holiday season',
        type: 'Percentage',
        discountValue: 15,
        validFrom: '2024-12-01',
        validTo: '2024-12-31',
        minOrder: 0,
        status: 'active',
        usageHistory: [
            { id: 1, user: 'John Doe', date: '2024-12-05', orderId: 'ORD12351' },
            { id: 2, user: 'Jane Smith', date: '2024-12-10', orderId: 'ORD12352' },
            { id: 3, user: 'Alice Johnson', date: '2024-12-15', orderId: 'ORD12353' },
        ],
        userUsed: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Jane Smith', email: 'jane.smith@example.com' },
            { id: 3, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },
        ],
        analytics: {
            totalRedemptions: 120,
            totalDiscountGiven: 1800,
            redemptionTrends: [
                { date: '2024-12-01', count: 20 },
                { date: '2024-12-02', count: 25 },
                { date: '2024-12-03', count: 30 },
                { date: '2024-12-04', count: 35 },
                { date: '2024-12-05', count: 40 },
            ],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
    {
        id: 6,
        code: 'SPRING5',
        description: '$5 off on spring collection',
        type: 'Fixed Amount',
        discountValue: 5,
        validFrom: '2024-03-01',
        validTo: '2024-05-31',
        minOrder: 20,
        status: 'inactive',
        usageHistory: [],
        userUsed: [],
        analytics: {
            totalRedemptions: 0,
            totalDiscountGiven: 0,
            redemptionTrends: [],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
    {
        id: 7,
        code: 'VIP25',
        description: '25% off for VIP customers',
        type: 'Percentage',
        discountValue: 25,
        validFrom: '2024-01-01',
        validTo: '2024-12-31',
        minOrder: 100,
        status: 'active',
        usageHistory: [
            { id: 1, user: 'John Doe', date: '2024-02-10', orderId: 'ORD12354' },
            { id: 2, user: 'Jane Smith', date: '2024-02-15', orderId: 'ORD12355' },
            { id: 3, user: 'Alice Johnson', date: '2024-02-20', orderId: 'ORD12356' },
        ],
        userUsed: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Jane Smith', email: 'jane.smith@example.com' },
            { id: 3, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },
        ],
        analytics: {
            totalRedemptions: 120,
            totalDiscountGiven: 1800,
            redemptionTrends: [
                { date: '2024-02-10', count: 1 },
                { date: '2024-02-15', count: 1 },
                { date: '2024-02-20', count: 1 },
            ],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
    {
        id: 8,
        code: 'FLASH50',
        description: '50% off for flash sale',
        type: 'Percentage',
        discountValue: 50,
        validFrom: '2024-06-10',
        validTo: '2024-06-12',
        minOrder: 0,
        status: 'active',
        usageHistory: [],
        userUsed: [],
        analytics: {
            totalRedemptions: 0,
            totalDiscountGiven: 0,
            redemptionTrends: [],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],

    },
    {
        id: 9,
        code: 'NEWYEAR30',
        description: '30% off for New Year',
        type: 'Percentage',
        discountValue: 30,
        validFrom: '2024-12-25',
        validTo: '2025-01-05',
        minOrder: 0,
        status: 'expired',
        usageHistory: [
            { id: 1, user: 'John Doe', date: '2024-12-26', orderId: 'ORD12357' },
            { id: 2, user: 'Jane Smith', date: '2024-12-27', orderId: 'ORD12358' },
            { id: 3, user: 'Alice Johnson', date: '2024-12-28', orderId: 'ORD12359' },
        ],
        userUsed: [
            { id: 1, img: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'John Doe', email: 'john.doe@example.com' },
            { id: 2, img: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Jane Smith', email: 'jane.smith@example.com' },
            { id: 3, img: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Alice Johnson', email: 'alice.johnson@example.com' },

        ],
        analytics: {
            totalRedemptions: 120,
            totalDiscountGiven: 1800,
            redemptionTrends: [
                { date: '2024-12-26', count: 20 },
                { date: '2024-12-27', count: 25 },
                { date: '2024-12-28', count: 30 },
                { date: '2024-12-29', count: 35 },
                { date: '2024-12-30', count: 40 },
            ],
        },
        attachedTerms: [
            'Valid for one-time use only.',
            'Cannot be combined with other offers.',
            'Applicable on select items only.',
            'Not redeemable for cash.',
        ],
        auditTrail: [
            { id: 1, action: 'Created', date: '2024-05-01', user: 'Admin' },
        ],


    },
];

export default voucherList;