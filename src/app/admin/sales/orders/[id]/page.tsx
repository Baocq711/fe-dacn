'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import orderList from '@/lib/mockData/mockOrder';

import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import SummaryForm from '@/features/order/components/SummaryForm';
import OrderTimeline from '@/features/order/components/OrderTimeline';

const steps = [
    { id: 'summary', label: 'Order Summary', completed: true },
    // { id: 'customer', label: 'Customer Information', completed: true },
    { id: 'tracking', label: 'Tracking & Shipment', completed: true },
    // { id: 'payment', label: 'Payment & Shipping', completed: true },
    { id: 'refunds', label: 'Refunds & Returns', completed: true },
];




const OrderDetailsPage = () => {
    const searchParams = useSearchParams();
    const [currentStep, setCurrentStep] = useState(() => {
        const initial = searchParams?.get('step');
        return initial ?? 'details';
    });
    
    useEffect(() => {
        const sp = searchParams?.get('step');
        setCurrentStep(sp ?? 'details');
    }, [searchParams]);
        
    
    const handleStepClick = (stepId: string) => {
        setCurrentStep(stepId);
    };
    
    const stepOrder = steps.map((s) => s.id);
    
    const handleBack = () => {
        const idx = stepOrder.indexOf(currentStep);
        if (idx > 0) setCurrentStep(stepOrder[idx - 1]);
    };
    
    const handleContinue = () => {
        const idx = stepOrder.indexOf(currentStep);
        if (idx < stepOrder.length - 1) setCurrentStep(stepOrder[idx + 1]);
    };
    const handleSubmit = async () => {
        // Placeholder: save changes flow. Replace with real form payload.
        try {
            console.log('Saving changes...');
            alert('Save changes (placeholder)');
        } catch (err) {
            console.error(err);
            alert('Failed to save changes');
        }
    };

    const params = useParams();
    const productId = params?.id as string | undefined;
    const order = orderList.find((item) => item.id === productId);
    const orderStatus = order?.status ?? 'PENDING';

    return (
        <div className='p-6 bg-white rounded-lg shadow-md grid grid-cols-1 md:grid-cols-4 gap-6 mt-6 ml-6 mr-6'>
            <div className='w-full flex items-center justify-between md:col-span-4'>
                <h1 className='text-2xl font-bold whitespace-nowrap'>
                    {`Order #${productId ?? 'Details'}`}
                </h1>
                <div className='flex-shrink-0'>
                    <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/">Home &gt;</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/admin">Sales &gt;</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/admin/sales/orders">
                                Orders Management &gt;
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbPage className='text-primary font-semibold'>
                                Order Details
                            </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </div>
            </div>
            <div className='order-2 flex-1 bg-gray-50 p-4 rounded-lg md:order-1 md:col-span-3'>
                {steps.map((step) => (
                    <div
                        key={step.id}
                        style={{ display: currentStep === step.id ? 'block' : 'none' }}
                        className='bg-white shadow-md p-4 rounded-lg'
                    >
                        <h2 className='text-xl font-semibold mb-4 p-4'>{step.label}</h2>
                        {(() => {
                            switch (step.id) {
                                case 'summary':
                                    return <SummaryForm />;
                                // case 'customer':
                                //     return <CustomerDetail />;
                                case 'tracking':
                                    return <OrderTimeline />;
                                // case 'payment':
                                //     return <p>Payment and shipping details go here.</p>;
                                case 'refunds':
                                    return <p>Refunds and returns details go here.</p>;
                                default:
                                    return null;
                            }
                        })()}
                    </div>
                ))}
                <div className='mt-6 flex items-center'>
                    <button
                        onClick={handleBack}
                        disabled={stepOrder.indexOf(currentStep) === 0}
                        className={`px-4 py-2 rounded transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'bg-gray-200 text-[#ff786cff] cursor-not-allowed' : 'bg-white text-[#ff786cff] hover:bg-[#ff786cff]/90'}`}
                    >
                        Back
                    </button>
                    {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
                        <button
                            onClick={handleSubmit}
                            className="ml-4 px-4 py-2 rounded bg-orange-500 text-white hover:bg-[#ff786cff] transition-colors"
                        >
                            Save changes ({orderStatus})
                        </button>
                    ) : (
                        <button
                            onClick={handleContinue}
                            disabled={stepOrder.indexOf(currentStep) === stepOrder.length - 1}
                            className={`ml-4 px-4 py-2 rounded transition-colors ${stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'}`}
                        >
                            Continue
                        </button>
                    )}

                </div>
            </div>

            <div className='order-1 w-full self-start md:order-2 md:col-span-1 md:sticky md:top-24 md:w-48 md:flex-shrink-0'>
                <NavigatePanel
                    steps={steps}
                    currentStep={currentStep}
                    onStepClick={handleStepClick}
                    mobileHorizontal
                />
            </div>
        </div>

    );
};

export default OrderDetailsPage