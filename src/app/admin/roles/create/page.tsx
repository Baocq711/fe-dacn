'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import NavigatePanel from '@/features/product/components/navigate-panel';
import GeneralInfoForm from '@/features/role/components/GeneralInfoForm';
import type { GeneralInfoValue } from '@/features/role/components/GeneralInfoForm';
import PermissionForm from '@/features/role/components/PermissionForm';
import ReviewDetails from '@/features/role/components/ReviewDetails';
import { createRole } from '@/features/role/services/role.service';
import { listPermissions } from '@/features/role/services/permission.service';

const steps = [
  { id: 'general', label: 'General Information', completed: true },
  { id: 'permissions', label: 'Permissions', completed: true },
  { id: 'review', label: 'Review Details', completed: true },
];

const DEFAULT_GENERAL: GeneralInfoValue = {
  code: '',
  name: '',
  description: '',
  isActive: true,
};

export default function AddRolePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(
    () => searchParams?.get('step') ?? 'general',
  );
  const [generalInfo, setGeneralInfo] =
    useState<GeneralInfoValue>(DEFAULT_GENERAL);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>(
    [],
  );
  const [permissionNames, setPermissionNames] = useState<
    Record<string, string>
  >({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const sp = searchParams?.get('step');
    setCurrentStep(sp ?? 'general');
  }, [searchParams]);

  // Preload permission names for review step
  const loadPermissionNames = useCallback(async () => {
    try {
      const res = await listPermissions({ limit: 200 });
      const map: Record<string, string> = {};
      for (const p of res.permissions ?? []) {
        map[p.permissionId] = p.name;
      }
      setPermissionNames(map);
    } catch {
      // non-fatal
    }
  }, []);

  useEffect(() => {
    if (currentStep === 'review') {
      loadPermissionNames();
    }
  }, [currentStep, loadPermissionNames]);

  const stepOrder = steps.map((s) => s.id);

  const handleStepClick = (stepId: string) => setCurrentStep(stepId);

  const handleBack = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx > 0) setCurrentStep(stepOrder[idx - 1]);
  };

  const handleContinue = () => {
    if (currentStep === 'general') {
      if (!generalInfo.code.trim() || !generalInfo.name.trim()) {
        toast.error('Role Code and Name are required');
        return;
      }
    }
    const idx = stepOrder.indexOf(currentStep);
    if (idx < stepOrder.length - 1) setCurrentStep(stepOrder[idx + 1]);
  };

  const handleSubmit = async () => {
    if (!generalInfo.code.trim() || !generalInfo.name.trim()) {
      toast.error('Role Code and Name are required');
      setCurrentStep('general');
      return;
    }
    setSubmitting(true);
    try {
      const _res = await createRole({
        code: generalInfo.code.trim(),
        name: generalInfo.name.trim(),
        description: generalInfo.description.trim() || undefined,
        isActive: generalInfo.isActive,
        permissionIds: selectedPermissionIds,
      });
      toast.success('Role created successfully');
      router.push('/admin/roles');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create role');
    } finally {
      setSubmitting(false);
    }
  };

  const isLastStep = stepOrder.indexOf(currentStep) === stepOrder.length - 1;

  return (
    <div className='mt-6 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
      <h1 className='mb-4 text-2xl font-bold md:col-span-4'>Tạo Vai Trò Mới</h1>

      <div className='flex-1 rounded-lg bg-gray-50 p-4 md:col-span-3'>
        {currentStep === 'general' && (
          <div className='space-y-4'>
            <h2 className='mb-2 text-xl font-semibold'>Thông Tin Tổng Quát</h2>
            <GeneralInfoForm
              value={generalInfo}
              onChange={setGeneralInfo}
            />
          </div>
        )}
        {currentStep === 'permissions' && (
          <div>
            <h2 className='mb-2 text-xl font-semibold'>Quyền</h2>
            <p className='text-muted-foreground mb-4 text-sm'>
              Select permissions to assign to this role.
            </p>
            <PermissionForm
              value={selectedPermissionIds}
              onChange={setSelectedPermissionIds}
            />
          </div>
        )}
        {currentStep === 'review' && (
          <div>
            <h2 className='mb-2 text-xl font-semibold'>Xem lại Chi tiết</h2>
            <p className='text-muted-foreground mb-4 text-sm'>
              Xem lại các thay đổi trước khi tạo.
            </p>
            <ReviewDetails
              general={generalInfo}
              permissionIds={selectedPermissionIds}
              permissionNames={permissionNames}
            />
          </div>
        )}

        <div className='mt-6 flex items-center gap-3'>
          <button
            onClick={handleBack}
            disabled={stepOrder.indexOf(currentStep) === 0}
            className='rounded border border-gray-300 px-4 py-2 text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'
          >
            Quay lại
          </button>
          {isLastStep ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className='rounded bg-orange-500 px-4 py-2 text-white transition-colors hover:bg-orange-600 disabled:opacity-50'
            >
              {submitting ? 'Đang tạo...' : 'Tạo Vai Trò'}
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className='rounded bg-[#ff786cff] px-4 py-2 text-white transition-colors hover:bg-orange-600'
            >
              Tiếp theo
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
}
