'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import BasicDetail from '@/features/product/components/BasicDetail';
import Medias from '@/features/product/components/Medias';
import DescriptionProduct from '@/features/product/components/DescriptionProduct';
import VariantsManagement from '@/features/product/components/Variants';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import ShippingDetails from '@/features/product/components/Shipping';

const steps = [
    { id: 'details', label: 'Basic Details', completed: true },
    { id: 'media', label: 'Medias', completed: true },
    { id: 'description', label: 'Description', completed: true },
    { id: 'shipping', label: 'Shipping', completed: true },
    { id: 'variants', label: 'Variants', completed: true },
];





const ProductDetailsPage = () => {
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
    const [productStatus, setProductStatus] = useState<'active' | 'inactive'>('inactive');

    const handleActivate = () => {
        setProductStatus('active');
    };

    return (
        <div className='p-6 bg-white rounded-lg shadow-md grid grid-cols-1 md:grid-cols-4 gap-6 mt-6 ml-6 mr-6'>
            <div className='w-full flex items-center justify-between md:col-span-4'>
                <h1 className='text-2xl font-bold whitespace-nowrap'>
                    Product Details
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
                            <BreadcrumbLink href="/admin/sales/products">
                                Products Management &gt;
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbPage className='text-primary font-semibold'>
                                Product Details
                            </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </div>
            </div>
            <div className='flex-1 bg-gray-50 p-4 rounded-lg md:col-span-3'>
                {currentStep === 'details' && (
                    <div className='bg-white p-4 rounded-lg'>
                        
                        {/* Form fields for role name, description, etc. */}
                        <div className='space-y-4'>
                            <h2 className='text-xl font-semibold mb-2'>Basic Details</h2>
                            <BasicDetail />
                        </div>
                    </div>
                )}
                {currentStep === 'media' && (
                    <div className='bg-white p-4 rounded-lg'>
                        <h2 className='text-xl font-semibold mb-2'>Medias</h2>
                        <Medias />
                    </div>
                )}
                {currentStep === 'description' && (
                    <div className='bg-white p-4 rounded-lg h-auto'>
                        <h2 className='text-xl font-semibold mb-2'>Description</h2>
                        <DescriptionProduct />
                    </div>
                )}
                {currentStep === 'shipping' && (
                    <div className='bg-white p-4 rounded-lg'>
                            <h2 className='text-xl font-semibold mb-2'>Shipping</h2>
                            <ShippingDetails />
                    </div>
                )}
                {currentStep === 'variants' && (
                    <div className='bg-white p-4 rounded-lg h-auto'>
                        
                        <VariantsManagement />
                    </div>
                )}
                <div className='mt-6 flex items-center'>
                    <button
                        onClick={handleBack}
                        disabled={stepOrder.indexOf(currentStep) === 0}
                        className={`px-4 py-2 rounded transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'bg-gray-200 text-[#ff786cff] cursor-not-allowed' : 'bg-white text-[#ff786cff] hover:bg-[#ff786cff]/90'}`}
                    >
                        Back
                    </button>
                    {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
                        productStatus === 'inactive' ? (
                            <button
                                onClick={handleActivate}
                                className="ml-4 px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 transition-colors"
                            >
                                Active
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                className="ml-4 px-4 py-2 rounded bg-orange-500 text-white hover:bg-[#ff786cff] transition-colors"
                            >
                                Save changes
                            </button>
                        )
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

            <div className='sticky top-24 w-48 flex-shrink-0 self-start md:col-span-1'>
                <NavigatePanel
                    steps={steps}
                    currentStep={currentStep}
                    onStepClick={handleStepClick}
                />
            </div>
        </div>

    );
};

export default ProductDetailsPage;