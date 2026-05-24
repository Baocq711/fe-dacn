'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import UserDetailsForm, {
  EMPTY_DETAILS,
} from '@/features/users/components/DetailsForm';
import type { DetailsValue } from '@/features/users/components/DetailsForm';
import DepartmentForm from '@/features/users/components/AssignRoleForm';
import ReviewDetail from '@/features/users/components/ReviewDetail';
import { listRoles } from '@/features/role/services/role.service';
import type { Role } from '@/features/role/types/role.types';
import { createUserAdmin } from '@/features/user/services/user.service';
import type { AdminCreateUserPayload } from '@/features/user/services/user.service';

function generatePassword(length = 12): string {
  const chars =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  const cryptoObj =
    typeof window !== 'undefined' ? window.crypto : undefined;
  if (cryptoObj) {
    const arr = new Uint32Array(length);
    cryptoObj.getRandomValues(arr);
    return Array.from(arr, (n) => chars[n % chars.length]).join('');
  }
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const steps = [
  { id: 'general', label: 'Thông tin chung', completed: true },
  { id: 'role', label: 'Gán vai trò', completed: true },
  { id: 'review', label: 'Xem xét chi tiết', completed: true },
];

const AddUserPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(() => {
    const initial = searchParams?.get('step');
    return initial ?? 'general';
  });
  const [details, setDetails] = useState<DetailsValue>(EMPTY_DETAILS);
  const [roleId, setRoleId] = useState('');
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const sp = searchParams?.get('step');
    setCurrentStep(sp ?? 'general');
  }, [searchParams]);

  useEffect(() => {
    listRoles({ limit: 50, includePermissionCount: true })
      .then((res) => setRoles(res.roles ?? []))
      .catch(() => {})
      .finally(() => setRolesLoading(false));
  }, []);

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
    const validUsers = details.users.filter(
      (u) => u.name.trim() && u.email.trim(),
    );
    if (validUsers.length === 0) {
      toast.error('Cần ít nhất một user có name và email');
      setCurrentStep('general');
      return;
    }
    if (!roleId) {
      toast.error('Vui lòng gán role trước khi submit');
      setCurrentStep('role');
      return;
    }
    if (details.accessType === 'custom' && details.password.trim().length < 8) {
      toast.error('Mật khẩu tối thiểu 8 ký tự');
      setCurrentStep('general');
      return;
    }

    setSubmitting(true);
    let created = 0;
    const failures: { email: string; message: string }[] = [];
    for (const u of validUsers) {
      const password =
        details.accessType === 'custom'
          ? details.password.trim()
          : generatePassword();
      const payload: AdminCreateUserPayload = {
        email: u.email.trim(),
        password,
        roleId,
        name: u.name.trim(),
      };
      try {
        await createUserAdmin(payload);
        created += 1;
      } catch (err) {
        failures.push({
          email: u.email.trim(),
          message: err instanceof Error ? err.message : 'Tạo user thất bại',
        });
      }
    }
    setSubmitting(false);

    if (created > 0) {
      toast.success(`Đã tạo ${created} user`);
    }
    for (const f of failures) {
      toast.error(`${f.email}: ${f.message}`);
    }
    if (failures.length === 0) {
      router.push('/admin/users');
    }
  };

  return (
    <div className='mt-6 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
      <h1 className='text-2xl font-bold md:col-span-4'>Tạo người dùng mới</h1>

      <div className='order-2 flex-1 rounded-lg bg-gray-50 p-4 md:order-1 md:col-span-3'>
        <div className='mb-4 text-sm'>
          {currentStep === 'general' && (
            <div>
              <UserDetailsForm
                value={details}
                onChange={setDetails}
              />
            </div>
          )}
          {currentStep === 'role' && (
            <div>
              <DepartmentForm
                roles={roles}
                loading={rolesLoading}
                value={roleId}
                onChange={setRoleId}
              />
            </div>
          )}
          {currentStep === 'review' && (
            <div>
              <ReviewDetail
                details={details}
                roleId={roleId}
                roles={roles}
              />
            </div>
          )}
        </div>
        <div className='mt-6 flex items-center'>
          <button
            onClick={handleBack}
            disabled={stepOrder.indexOf(currentStep) === 0}
            className={`rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'cursor-not-allowed bg-gray-200 text-[#ff786cff]' : 'bg-white text-[#ff786cff] hover:bg-[#ff786cff]/90'}`}
          >
            Quay lại
          </button>
          {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className={`ml-4 rounded px-4 py-2 text-white transition-colors ${submitting ? 'cursor-not-allowed bg-orange-300' : 'bg-orange-500 hover:bg-[#ff786cff]'}`}
            >
              {submitting ? 'Đang thêm...' : 'Thêm người dùng'}
            </button>
          ) : (
            <button
              onClick={handleContinue}
              disabled={stepOrder.indexOf(currentStep) === stepOrder.length - 1}
              className={`ml-4 rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? 'cursor-not-allowed bg-gray-200 text-gray-500' : 'bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'}`}
            >
              Tiếp tục
            </button>
          )}
        </div>
      </div>
      <div className='order-1 w-full self-start md:sticky md:top-24 md:order-2 md:col-span-1 md:w-48 md:shrink-0'>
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
