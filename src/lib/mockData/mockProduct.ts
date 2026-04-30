
const productsList = [
    {
        id: 1,
        name: 'Product 1',
        description: 'This is a great product.This is a great product.This is a great product.This is a great product.This is a great product.',
        image: 'https://picsum.photos/200/300/?random=1',
        category: 'Category A',
        brand: 'Brand X',
        variants: [
            { id: 'v1', name: 'Variant 1', price: 19.99, stock: 100 },
            { id: 'v2', name: 'Variant 2', price: 24.99, stock: 50 },
        ],
        rating: 4.5,
        status: 'active',
        dateCreated: '2023-01-01',
        dateModified: '2023-01-01',
    },
    {
        id: 2,
        name: 'Product 2',
        description: 'This is another great product.',
        image: 'https://picsum.photos/200/300/?random=2',
        category: 'Category B',
        brand: 'Brand Y',
        variants: [
            { id: 'v1', name: 'Variant 1', price: 24.99, stock: 100 },
            { id: 'v2', name: 'Variant 2', price: 29.99, stock: 50 },
        ],
        rating: 4.0,
        status: 'active',
        dateCreated: '2023-01-01',
        dateModified: '2023-01-01',
    },
    {
        id: 3,
        name: 'Product 3',
        description: 'This is an affordable product.',
        image: 'https://picsum.photos/200/300/?random=3',
        category: 'Category A',
        brand: 'Brand Z',
        variants: [
            { id: 'v1', name: 'Variant 1', price: 9.99, stock: 100 },
            { id: 'v2', name: 'Variant 2', price: 11.99, stock: 50 },
        ],
        rating: 3.5,
        status: 'active',
        dateCreated: '2023-01-01',
        dateModified: '2023-01-01',
    },
    {
        id: 4,
        name: 'Product 4',
        description: 'This is a premium product.',
        image: 'https://picsum.photos/200/300/?random=4',
        category: 'Category C',
        brand: 'Brand X',
        variants: [
            { id: 'v1', name: 'Variant 1', price: 49.99, stock: 20 },
            { id: 'v2', name: 'Variant 2', price: 59.99, stock: 10 },
        ],
        rating: 4.8,
        status: 'active',

        dateCreated: '2023-01-01',
        dateModified: '2023-01-01',
    },
    {
        id: 5,
        name: 'Product 5',
        description: 'This is a popular product.',
        image: 'https://picsum.photos/200/300/?random=5',
        category: 'Category B',
        brand: 'Brand Y',
        variants: [
            { id: 'v1', name: 'Variant 1', price: 14.99, stock: 100 },
            { id: 'v2', name: 'Variant 2', price: 16.99, stock: 50 },
            { id: 'v3', name: 'Variant 3', price: 18.99, stock: 25 },
        ],

        rating: 4.2,
        status: 'active',
        dateCreated: '2023-01-01',
        dateModified: '2023-01-01',
    },
];

export default productsList;

export function getProducts() {
    return productsList;
}

export function getProductById(id: number) {
    return productsList.find(product => product.id === id);
}