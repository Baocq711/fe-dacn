

const reviewData = [
    {
        id: 1,
        productImg: 'https://picsum.photos/40/40?random=1',
        productName: 'Product A',
        productPrice: '$19.99',
        reviewerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
        reviewerName: 'John Doe',
        rating: 4,
        comment: 'Great product! Highly recommend. Great product! Highly recommend.Great product! Highly recommend.Great product! Highly recommend.Great product! Highly recommend.Great product! Highly recommend.Great product! Highly recommend.',
        date: '2024-06-01',
        status: 'approved',
        reviewerEmail: 'john.doe@example.com',
    },
    {
        id: 2,
        productImg: 'https://picsum.photos/40/40?random=2',
        productName: 'Product B',
        productPrice: '$29.99',
        reviewerImage: 'https://randomuser.me/api/portraits/men/2.jpg',
        reviewerName: 'Jane Smith',
        reviewerEmail: 'jane.smith@example.com',
        rating: 5,
        comment: 'Excellent quality and fast shipping.',
        date: '2024-06-02',
        status: 'pending',
    },
    {
        id: 3,
        productImg: 'https://picsum.photos/40/40?random=3',
        productName: 'Product C',
        productPrice: '$39.99',
        reviewerImage: 'https://randomuser.me/api/portraits/women/3.jpg',
        reviewerName: 'Alice Johnson',
        reviewerEmail: 'alice.johnson@example.com',
        rating: 3,
        comment: 'Good value for the price, but could be better.',
        attachFile: [
            { name: 'image1.jpg', imgage: 'https://picsum.photos/100/100?random=1' },
            { name: 'image2.jpg', imgage: 'https://picsum.photos/100/100?random=2' },
        ],
        date: '2024-06-03',
        status: 'rejected',
    },
];

export default reviewData;

export function getReviews() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(reviewData);
        }, 500); // Simulate network delay
    });
}