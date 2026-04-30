'use client';

import { Check } from 'lucide-react';
import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
// import { FormDescription, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import GeneralInfoForm from '@/features/role/components/GeneralInfoForm';
import PermissionForm from '@/features/role/components/PermissionForm';
import ReviewDetails from '@/features/role/components/ReviewDetails';
// import AddRolePage from '../add/page';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
const steps = [
    { id: 'general', label: 'General Information', completed: true },
    { id: 'permissions', label: 'Permissions', completed: true },
    { id: 'review', label: 'Review Details', completed: true },
];



const EditRolePage = () => {
    const searchParams = useSearchParams();
    const [currentStep, setCurrentStep] = useState(() => {
        const initial = searchParams?.get('step');
        return initial ?? 'general';
    });

    useEffect(() => {
        const sp = searchParams?.get('step');
        setCurrentStep(sp ?? 'general');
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
        // TODO: collect form state and submit to API
        try {
            // placeholder action
            console.log('Submitting role...');
            alert('Role submitted (placeholder)');
        } catch (err) {
            console.error(err);
            alert('Failed to submit role');
        }
    };
    

    return (
        <div className='p-6 bg-white rounded-lg shadow-md grid grid-cols-1 md:grid-cols-4 gap-6 mt-6 ml-6 mr-6'>
            <div className='flex justify-between items-start md:col-span-4'>
                <h1 className='text-2xl font-bold mb-4 md:col-span-4'>Edit Role</h1>
                <Breadcrumb>
                                    <BreadcrumbList className="flex items-center gap-1">
                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                        href="/"
                                        className="text-gray-500 hover:text-[#ff786cff] hover:underline"
                                        >
                                        Home
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>

                                    <span>&gt;</span>

                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                        href="/admin"
                                        className="text-gray-500 hover:text-[#ff786cff] hover:underline"
                                        >
                                        Admin
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    
                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                        href="/admin/roles"
                                        className="text-gray-500 hover:text-[#ff786cff] hover:underline"
                                        >
                                        Role Management
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <span>&gt;</span>

                                    <BreadcrumbItem className="text-primary font-semibold">
                                        Role Details
                                    </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>
            </div>
            
            <div className='flex-1 bg-gray-50 p-4 rounded-lg md:col-span-3'>
                {currentStep === 'general' && (
                    <div>
                        
                        {/* Form fields for role name, description, etc. */}
                        <div className='space-y-4'>
                            <h2 className='text-xl font-semibold mb-2'>General Information</h2>
                            <GeneralInfoForm />
                            
                        </div>
                    </div>
                )}
                {currentStep === 'permissions' && (
                    <div>
                        <h2 className='text-xl font-semibold mb-2'>Permissions</h2>
                        <p className='text-sm text-muted-foreground mb-4'>
                            Define granular permissions for each module.
                        </p>
                        {/* Form fields for selecting permissions */}
                        <PermissionForm />
                    </div>
                )}
                {currentStep === 'review' && (
                    <div>
                        <h2 className='text-xl font-semibold mb-2'>Review Details</h2>
                        <p className='text-sm text-muted-foreground mb-4'>
                            Review the role details before saving the changes.
                        </p>
                        {/* Form fields for assigning users to the role */}
                        <ReviewDetails />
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
                        <button
                            onClick={handleSubmit}
                            className="ml-4 px-4 py-2 rounded bg-orange-500 text-white hover:bg-[#ff786cff] transition-colors"
                        >
                            Submit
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

export default EditRolePage;