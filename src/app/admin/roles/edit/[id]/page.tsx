'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import NavigatePanel from '@/features/product/components/navigate-panel';
import GeneralInfoForm from '@/features/role/components/GeneralInfoForm';
import type { GeneralInfoValue } from '@/features/role/components/GeneralInfoForm';
import PermissionForm from '@/features/role/components/PermissionForm';
import ReviewDetails from '@/features/role/components/ReviewDetails';
import {
  getRole,
  updateRole,
  setRolePermissions,
} from '@/features/role/services/role.service';
import { listPermissions } from '@/features/role/services/permission.service';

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

export default function EditRolePage() {
  const params = useParams();
  const roleId = params?.id as string;
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState('general');
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoValue>(EMPTY_GENERAL);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>([]);
  const [permissionNames, setPermissionNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!roleId) return;
    getRole(roleId, { includePermissions: true })
      .then((res) => {
        const role = res.role;
        setGeneralInfo({
          code: role.code,
          name: role.name,
          description: role.description ?? '',
          isActive: role.isActive,
        });
        if (role.permissions) {
          setSelectedPermissionIds(role.permissions.map((p) => p.id));
        }
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Failed to load role'))
      .finally(() => setLoading(false));
  }, [roleId]);

  const loadPermissionNames = useCallback(async () => {
    try {
      const res = await listPermissions({ limit: 200 });
      const map: Record<string, string> = {};
      for (const p of res.permissions ?? []) {
        map[p.id] = p.name;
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
      if (!generalInfo.name.trim()) {
        toast.error('Role Name is required');
        return;
      }
    }
    const idx = stepOrder.indexOf(currentStep);
    if (idx < stepOrder.length - 1) setCurrentStep(stepOrder[idx + 1]);
  };

  const handleSubmit = async () => {
    if (!generalInfo.name.trim()) {
      toast.error('Role Name is required');
      setCurrentStep('general');
      return;
    }
    setSubmitting(true);
    try {
      await updateRole(roleId, {
        name: generalInfo.name.trim(),
        description: generalInfo.description.trim() || undefined,
        isActive: generalInfo.isActive,
      });
      await setRolePermissions(roleId, selectedPermissionIds);
      toast.success('Role updated successfully');
      router.push('/admin/roles');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update role');
    } finally {
      setSubmitting(false);
    }
  };

  const isLastStep = stepOrder.indexOf(currentStep) === stepOrder.length - 1;

  if (loading) {
    return (
      <div className='p-6 ml-6 mr-6 mt-6'>
        <p className='text-gray-500'>Loading role...</p>
      </div>
    );
  }

  return (
    <div className='p-6 bg-white rounded-lg shadow-md grid grid-cols-1 md:grid-cols-4 gap-6 mt-6 ml-6 mr-6'>
      <h1 className='text-2xl font-bold mb-4 md:col-span-4'>Edit Role</h1>

      <div className='flex-1 bg-gray-50 p-4 rounded-lg md:col-span-3'>
        {currentStep === 'general' && (
          <div className='space-y-4'>
            <h2 className='text-xl font-semibold mb-2'>General Information</h2>
            <GeneralInfoForm value={generalInfo} onChange={setGeneralInfo} />
          </div>
        )}
        {currentStep === 'permissions' && (
          <div>
            <h2 className='text-xl font-semibold mb-2'>Permissions</h2>
            <p className='text-sm text-muted-foreground mb-4'>
              Update permissions for this role.
            </p>
            <PermissionForm
              value={selectedPermissionIds}
              onChange={setSelectedPermissionIds}
            />
          </div>
        )}
        {currentStep === 'review' && (
          <div>
            <h2 className='text-xl font-semibold mb-2'>Review Details</h2>
            <p className='text-sm text-muted-foreground mb-4'>
              Review your changes before saving.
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
            className='px-4 py-2 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
          >
            Back
          </button>
          {isLastStep ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className='px-4 py-2 rounded bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 transition-colors'
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className='px-4 py-2 rounded bg-[#ff786cff] text-white hover:bg-orange-600 transition-colors'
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
}