'use client';

import NavigatePanel from "@/features/product/components/navigate-panel";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { User } from "lucide-react";
import UserDetailsForm from "@/features/users/components/DetailsForm";
import PermissionForm from "@/features/role/components/PermissionForm";
import DepartmentForm from "@/features/users/components/AssignRoleForm";
import ReviewDetail from "@/features/users/components/ReviewDetail";

const steps = [
    { id: 'general', label: 'General Information', completed: true },
    { id: 'role', label: 'Assign Role', completed: true },
    { id: 'permissions', label: 'Custom Permissions', completed: true },
    { id: 'review', label: 'Review Details', completed: true },
];

const AddUserPage = () => {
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
            <h1 className='text-2xl font-bold md:col-span-4'>Add New User</h1>
                
            <div className='order-2 flex-1 rounded-lg bg-gray-50 p-4 md:order-1 md:col-span-3'>
                <div className='mb-4 text-sm'>
                    {currentStep === 'general' && (
                        <div>
                            <UserDetailsForm />
                        </div>

                    )}
                    {currentStep === 'role' && (
                        <div>
                            <DepartmentForm />
                        </div>

                    )}
                    {currentStep === 'permissions' && (
                        <div>
                            <PermissionForm />
                        </div>

                    )}
                    {currentStep === 'review' && (
                        <div>
                            <ReviewDetail />
                        </div>

                    )}

                </div>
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
                            Add User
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
            <div className='order-1 w-full self-start md:order-2 md:col-span-1 md:w-48 md:flex-shrink-0 md:sticky md:top-24'>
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

export default AddUserPage;