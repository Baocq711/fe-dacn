'use client';

import Header from '@/components/layout/Header';
import ProgressBar from '@/components/order/ProgressBar';
import React from 'react';
import Footer from '@/components/layout/Footer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
const orderInfo = [
    {
        id: '123456789',
        date: '2024-06-01',
        status: 'Delivered',
        total: '$99.99',
        trackingNumber: 'TRACK123456',
        items: [
            { name: 'Product 1', quantity: 2, price: 19.99 },
            { name: 'Product 2', quantity: 1, price: 59.99 },
        ],
    }
]

const OrderDetailPage = () => {

        return (
            <div className="p-4 bg-gray-100 min-h-screen">
                <Header />
                <main className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow mt-6">
                    <div className="mb-6 flex flex-col gap-6">
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold">Order {orderInfo[0].id}</h1>
                            </div>
                            <div className="flex justify-end items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${orderInfo[0].status === 'Delivered' ? 'bg-green-100 text-green-800' : orderInfo[0].status === 'Shipped' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {orderInfo[0].status}
                                </span>
                            </div>

                        </div>
                    <div className="mx-auto flex w-full justify-center">
                        <ProgressBar
                            steps={[
                                { key: 'placed', title: 'Order Placed', date: '2024-06-01' },
                                { key: 'processed', title: 'Processing', date: '2024-06-02' },
                                { key: 'shipped', title: 'Shipped', date: '2024-06-03' },
                                { key: 'delivered', title: 'Delivered', date: '2024-06-05' },
                            ]}
                            current={3}
                        />
                    </div>

                    <div className="mb-4">
                        {/* Tracking support */}
                        <h4 className="font-semibold">Tracking & Support</h4>
                        <div className="flex items-center gap-2 mt-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#FF786CFF" className="bi bi-truck" viewBox="0 0 16 16">
                            <path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"/>
                            </svg>
                            <p>Tracking Number: {orderInfo[0].trackingNumber}</p>
                            <span className="flex items-center border rounded-md border-gray-300 h-auto px-1 text-sm text-gray-500 cursor-pointer hover:bg-gray-100">
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" className="bi bi-clipboard mr-1" viewBox="0 0 16 16">
                                <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z"/>
                                <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0z"/>
                                </svg>
                                Copy
                            </span>
                        </div>
                        
                    </div>
                    <div className="mb-2 border-b pb-4">
                        {/* order summary */}
                        <h4 className="font-semibold">Order Summary</h4>
                        <div className="flex items-center gap-2 mt-2">
                            <h5 className="text-gray-600">Order Date:</h5>
                            <p className="text-gray-600">{orderInfo[0].date}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <h5 className="text-gray-600">Total Amount:</h5>
                            <p className="text-gray-600">{orderInfo[0].total}</p>
                        </div>
                    </div>
                    <div>
                        <h5 className="text-gray-600 font-semibold mb-4">Items Purchased</h5>
                        <ScrollArea className="h-64">
                            <div className="space-y-4 p-1">
                            {orderInfo[0].items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center">
                                <div className="flex items-center">
                                    <img
                                    src={`https://via.placeholder.com/60?text=Item+${index + 1}`}
                                    alt={item.name}
                                    className="w-16 h-16 object-cover rounded"
                                    />
                                </div>
                                <div className="flex-1 mx-4">
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                </div>
                                <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                            ))}
                            </div>
                        </ScrollArea>
                        </div>
                    </div>
                    <div className="border-t pt-4">
                        <Button
                            className="bg-[#FF786CFF] text-white hover:bg-[#ff5c52] mx-auto block"
                            onClick={() => window.ononline?.(new Event('online'))}
                        >
                            Continue Shopping
                        </Button>
                    </div>
                    
                </main>
                <Footer />

            </div>
        );
};

export default OrderDetailPage;