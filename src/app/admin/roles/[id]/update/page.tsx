'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import GeneralInfoForm from '@/features/role/components/GeneralInfoForm';
import type { GeneralInfoValue } from '@/features/role/components/GeneralInfoForm';
import PermissionForm from '@/features/role/components/PermissionForm';
import ReviewDetails from '@/features/role/components/ReviewDetails';

const steps = [
  { id: 'general', label: 'General Information', completed: true },
  { id: 'permissions', label: 'Permissions', completed: true },
  { id: 'review', label: 'Review Details', completed: true },
];

const EMPTY_GENERAL: GeneralInfoValue = {
  code: '',
  name: '',
  description: '',
  isActive: true,
};

const EditRolePage = () => {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(() => {
    const initial = searchParams?.get('step');
    return initial ?? 'general';
  });
  const [generalInfo, setGeneralInfo] =
    useState<GeneralInfoValue>(EMPTY_GENERAL);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>(
    [],
  );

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
      <h1 className='mb-4 text-2xl font-bold md:col-span-4'>Edit Role</h1>
      <div className='flex-1 rounded-lg bg-gray-50 p-4 md:col-span-3'>
        {currentStep === 'general' && (
          <div>
            {/* Form fields for role name, description, etc. */}
            <div className='space-y-4'>
              <h2 className='mb-2 text-xl font-semibold'>
                General Information
              </h2>
              <GeneralInfoForm
                value={generalInfo}
                onChange={setGeneralInfo}
              />
            </div>
          </div>
        )}
        {currentStep === 'permissions' && (
          <div>
            <h2 className='mb-2 text-xl font-semibold'>Permissions</h2>
            <p className='text-muted-foreground mb-4 text-sm'>
              Define granular permissions for each module.
            </p>
            {/* Form fields for selecting permissions */}
            <PermissionForm
              value={selectedPermissionIds}
              onChange={setSelectedPermissionIds}
            />
          </div>
        )}
        {currentStep === 'review' && (
          <div>
            <h2 className='mb-2 text-xl font-semibold'>Review Details</h2>
            <p className='text-muted-foreground mb-4 text-sm'>
              Review the role details before saving the changes.
            </p>
            {/* Form fields for assigning users to the role */}
            <ReviewDetails
              general={generalInfo}
              permissionIds={selectedPermissionIds}
            />
          </div>
        )}
        <div className='mt-6 flex items-center'>
          <button
            onClick={handleBack}
            disabled={stepOrder.indexOf(currentStep) === 0}
            className={`rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'cursor-not-allowed bg-gray-200 text-[#ff786cff]' : 'bg-white text-[#ff786cff] hover:bg-orange-100'}`}
          >
            Back
          </button>
          {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
            <button
              onClick={handleSubmit}
              className='ml-4 rounded bg-orange-500 px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]'
            >
              Submit
            </button>
          ) : (
            <button
              onClick={handleContinue}
              disabled={stepOrder.indexOf(currentStep) === stepOrder.length - 1}
              className={`ml-4 rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? 'cursor-not-allowed bg-gray-200 text-gray-500' : 'bg-[#ff786cff] text-white hover:bg-orange-600'}`}
            >
              Continue
            </button>
          )}
        </div>
      </div>

      <div className='sticky top-24 w-48 shrink-0 self-start md:col-span-1'>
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

