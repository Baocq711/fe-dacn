import { add } from "date-fns";
import { date } from "zod";


const orderList = [
    {
        id: 'ORD-001',
        customerName: {
            name: 'John Doe',
            email: 'john.doe@example.com',
            address: '123 Main St, Anytown, USA',
            phone: '+1 555-123-4567'
        },
        items: [
            {
                productId: 'PROD-001',
                img: 'https://storage.googleapis.com/medusa-nextjs-commerce/images/product-1.jpg',
                name: 'Product 1',
                quantity: 2,
                price: 50.00
            },
            {
                productId: 'PROD-002',
                img: 'https://storage.googleapis.com/medusa-nextjs-commerce/images/product-2.jpg',
                name: 'Product 2',
                quantity: 1,
                price: 50.00
            }
        ],
        totalAmount: 150.00,
        status: 'CONFIRMED',
        orderDate: '2024-06-01T10:00:00Z',
        orderTimeline: [
            {
                status: 'Order Placed',
                timestamp: '2024-06-01T10:00:00Z'
            },
            {
                status: 'Payment Confirmed',
                timestamp: '2024-06-01T10:05:00Z'
            },
            {
                status: 'CONFIRMED',
                timestamp: '2024-06-01T12:00:00Z'
            }
        ],
        shipment: {
            carrier: 'FedEx',
            trackingNumber: '1234567890',
            estimatedDelivery: add(new Date('2024-06-01T12:00:00Z'), { days: 5 }).toISOString(),
            dateShipped: null
        },
        payment: {
            method: 'Credit Card',
            transactionId: 'txn_1234567890',
            amount: 150.00,
            status: 'Paid',
            paidAt: '2024-06-01T10:05:00Z',
            attachments: [
                {
                    id: 'att_001',
                    filename: 'receipt.pdf',
                    url: 'https://example.com/receipt.pdf'
                }
            ]
        }

    },
    {
        id: 'ORD-002',
        customerName: {
            name: 'Jane Smith',
            email: 'jane.smith@example.com'
        },
        items: [
            {
                productId: 'PROD-003',
                img: 'https://storage.googleapis.com/medusa-nextjs-commerce/images/product-3.jpg',
                name: 'Product 3',
                quantity: 2,
                price: 100.00
            }
        ],
        totalAmount: 250.00,
        status: 'COMPLETED',
        orderDate: '2024-06-02T12:30:00Z',
        orderTimeline: [
            {
                status: 'Order Placed',
                timestamp: '2024-06-02T12:30:00Z'
            },
            {
                status: 'Payment Confirmed',
                timestamp: '2024-06-02T12:35:00Z'
            },
            {
                status: 'COMPLETED',
                timestamp: '2024-06-02T14:00:00Z'
            }
        ],
        shipment: {
            carrier: 'FedEx',
            trackingNumber: '1234567890',
            estimatedDelivery: add(new Date('2024-06-02T14:00:00Z'), { days: 5 }).toISOString(),
            dateShipped: '2024-06-02T14:00:00Z'
        },
        payment: {
            method: 'Credit Card',
            transactionId: 'txn_1234567890',
            amount: 250.00,
            status: 'Paid',
            paidAt: '2024-06-02T12:35:00Z',
            attachments: []
        }


    },
    {
        id: 'ORD-003',
        customerName: {
            name: 'Alice Johnson',
            email: 'alice.johnson@example.com'
        },
        items: [
            {
                productId: 'PROD-004',
                img: 'https://storage.googleapis.com/medusa-nextjs-commerce/images/product-4.jpg',
                name: 'Product 4',
                quantity: 1,
                price: 100.00
            }
        ],
        totalAmount: 100.00,
        status: 'COMPLETED',
        orderDate: '2024-06-03T15:45:00Z',
        payment: {
            method: 'Credit Card',
            transactionId: 'txn_1234567890',
            amount: 100.00,
            status: 'Paid',
            paidAt: '2024-06-03T15:50:00Z',
            attachments: [
                {
                    id: 'att_002',
                    filename: 'receipt.pdf',
                    url: 'https://example.com/receipt.pdf'
                }
            ]
        },
        orderTimeline: [
            {
                status: 'Order Placed',
                timestamp: '2024-06-03T15:45:00Z'
            },
            {
                status: 'Payment Confirmed',
                timestamp: '2024-06-03T15:50:00Z'
            },
            {
                status: 'COMPLETED',
                timestamp: '2024-06-03T17:00:00Z'
            }
        ],
        shipment: {
            carrier: 'FedEx',
            trackingNumber: '1234567890',
            estimatedDelivery: add(new Date('2024-06-03T17:00:00Z'), { days: 5 }).toISOString(),
            dateDelivered: add(new Date('2024-06-03T17:00:00Z'), { days: 5 }).toISOString()
        }

    },
];

export default orderList;