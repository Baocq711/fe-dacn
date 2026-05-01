'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { User } from 'lucide-react';
import UserDetailsForm from '@/features/users/components/DetailsForm';
import PermissionForm from '@/features/role/components/PermissionForm';
import DepartmentForm from '@/features/users/components/AssignRoleForm';
import ReviewDetail from '@/features/users/components/ReviewDetail';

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
  const [selectedPermissionIds, setSelectedPermissionIds] = React.useState<
    string[]
  >([]);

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
    <div className='mt-6 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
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
              <PermissionForm
                value={selectedPermissionIds}
                onChange={setSelectedPermissionIds}
              />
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
            className={`rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'cursor-not-allowed bg-gray-200 text-[#ff786cff]' : 'bg-white text-[#ff786cff] hover:bg-[#ff786cff]/90'}`}
          >
            Back
          </button>
          {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
            <button
              onClick={handleSubmit}
              className='ml-4 rounded bg-orange-500 px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]'
            >
              Add User
            </button>
          ) : (
            <button
              onClick={handleContinue}
              disabled={stepOrder.indexOf(currentStep) === stepOrder.length - 1}
              className={`ml-4 rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? 'cursor-not-allowed bg-gray-200 text-gray-500' : 'bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'}`}
            >
              Continue
            </button>
          )}
        </div>
      </div>
      <div className='order-1 w-full self-start md:sticky md:top-24 md:order-2 md:col-span-1 md:w-48 md:flex-shrink-0'>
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
