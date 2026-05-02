const refundsList = [
  {
    id: 'REF123456',
    orderId: 'ORD987654',
    customer: 'John Doe',
    date: '2024-06-01T10:00:00Z',
    items: [
      {
        images: 'https://picsum.photos/60/60/?random=1',
        name: 'Product 1',
        quantity: 2,
        price: 50.0,
      },
      {
        images: 'https://picsum.photos/60/60/?random=2',
        name: 'Product 2',
        quantity: 1,
        price: 50.0,
      },
    ],
    reason: 'Received wrong item',
    attachment: {
      name: 'wrong_item.jpg',
      image: 'https://picsum.photos/100/100/?random=2',
    },
    solution: 'Voucher for future purchase',
    amount: 150.0,
    method: 'Voucher',
    status: 'PENDING',
  },
  {
    id: 'REF123457',
    orderId: 'ORD987655',
    customer: 'Jane Smith',
    date: '2024-06-02T11:30:00Z',
    items: [
      {
        images: 'https://picsum.photos/60/60/?random=3',
        name: 'Product 3',
        quantity: 1,
        price: 100.0,
      },
    ],
    reason: 'Product out of stock',
    attachment: {
      name: 'out_of_stock.jpg',
      image: 'https://picsum.photos/100/100/?random=1',
    },
    solution: 'Refund to original payment method',
    amount: 200.0,
    method: 'Bank Transfer',
    status: 'CONFIRMED',
  },
  {
    id: 'REF123458',
    orderId: 'ORD987656',
    customer: 'Alice Johnson',
    date: '2024-06-03T14:45:00Z',
    items: [
      {
        images: 'https://picsum.photos/60/60/?random=1',
        name: 'Product A',
        quantity: 1,
        price: 50.0,
      },
      {
        images: 'https://picsum.photos/60/60/?random=2',
        name: 'Product B',
        quantity: 2,
        price: 25.0,
      },
    ],
    reason: 'Product does not meet quality standards',
    attachment: [
      {
        name: 'quality_issue1.jpg',
        image: 'https://picsum.photos/100/100/?random=3',
      },
      {
        name: 'quality_issue2.jpg',
        image: 'https://picsum.photos/100/100/?random=4',
      },
    ],
    amount: 75.0,
    solution: 'Exchange for a different product',
    method: 'Exchange',
    status: 'REJECTED',
  },
  {
    id: 'REF123459',
    orderId: 'ORD987657',
    customer: 'Bob Brown',
    date: '2024-06-04T09:15:00Z',
    items: [
      {
        images: 'https://picsum.photos/60/60/?random=3',
        name: 'Product C',
        quantity: 1,
        price: 120.0,
      },
    ],
    reason: 'Product damaged during shipping',
    attachment: {
      name: 'damage_photo.jpg',
      image: 'https://picsum.photos/100/100/?random=4',
    },
    amount: 120.0,
    solution: 'Repair the product',
    method: 'Repair Service',
    status: 'REFUNDED',
  },
];

export default refundsList;
