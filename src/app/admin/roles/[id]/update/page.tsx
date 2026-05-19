'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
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

const EditRolePage = () => {
  const params = useParams();
  const roleId = params?.id as string;
  const router = useRouter();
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
  const [permissionNames, setPermissionNames] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const sp = searchParams?.get('step');
    setCurrentStep(sp ?? 'general');
  }, [searchParams]);

  const loadRole = useCallback(async () => {
    if (!roleId) return;
    setLoading(true);
    try {
      const [roleDetail, permRes] = await Promise.all([
        getRole(roleId, { includePermissions: true }),
        listPermissions({ limit: 200 }),
      ]);
      if (!roleDetail?.role) {
        toast.error('Không tìm thấy vai trò');
        router.replace('/admin/roles');
        return;
      }
      const role = roleDetail.role;
      setGeneralInfo({
        code: role.code,
        name: role.name,
        description: role.description ?? '',
        isActive: role.isActive,
      });
      setSelectedPermissionIds(
        roleDetail.permissions.map((p) => p.permissionId),
      );
      const map: Record<string, string> = {};
      for (const p of permRes.permissions ?? []) {
        map[p.permissionId] = p.name;
      }
      setPermissionNames(map);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load role');
      router.replace('/admin/roles');
    } finally {
      setLoading(false);
    }
  }, [roleId, router]);

  useEffect(() => {
    loadRole();
  }, [loadRole]);

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
  };

  const stepOrder = steps.map((s) => s.id);

  const handleBack = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx > 0) setCurrentStep(stepOrder[idx - 1]);
  };

  const handleContinue = () => {
    if (currentStep === 'general' && !generalInfo.name.trim()) {
      toast.error('Role Name is required');
      return;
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
      await Promise.all([
        updateRole(roleId, {
          name: generalInfo.name.trim(),
          description: generalInfo.description.trim() || undefined,
          isActive: generalInfo.isActive,
        }),
        setRolePermissions(roleId, selectedPermissionIds),
      ]);
      toast.success('Role updated successfully');
      router.push('/admin/roles');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update role');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className='p-6 text-gray-500'>Loading role...</div>;
  }

  return (
    <div className='mt-6 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
      <h1 className='mb-4 text-2xl font-bold md:col-span-4'>Edit Role</h1>
      <div className='flex-1 rounded-lg bg-gray-50 p-4 md:col-span-3'>
        {currentStep === 'general' && (
          <div>
            <div className='space-y-4'>
              <h2 className='mb-2 text-xl font-semibold'>
                General Information
              </h2>
              <GeneralInfoForm
                value={generalInfo}
                onChange={setGeneralInfo}
                disableCode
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
            <ReviewDetails
              general={generalInfo}
              permissionIds={selectedPermissionIds}
              permissionNames={permissionNames}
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
              disabled={submitting}
              className='ml-4 rounded bg-orange-500 px-4 py-2 text-white transition-colors hover:bg-[#ff786cff] disabled:cursor-not-allowed disabled:opacity-50'
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className='ml-4 rounded bg-[#ff786cff] px-4 py-2 text-white transition-colors hover:bg-orange-600'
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
