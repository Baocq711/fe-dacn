'use client';

import NavigatePanel from '@/features/product/components/navigate-panel';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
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
} from '@/components/ui/breadcrumb';
import ShippingDetails from '@/features/product/components/Shipping';

const steps = [
  { id: 'details', label: 'Thông tin cơ bản', completed: true },
  { id: 'media', label: 'Hình ảnh', completed: true },
  { id: 'description', label: 'Mô tả', completed: true },
  { id: 'shipping', label: 'Vận chuyển', completed: true },
  { id: 'variants', label: 'Biến thể', completed: true },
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

  const [productStatus, setProductStatus] = useState<'active' | 'inactive'>(
    'inactive',
  );

  const handleActivate = () => {
    setProductStatus('active');
  };

  return (
    <div className='mt-8 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
      <div className='flex w-full items-center justify-between md:col-span-4'>
        <h1 className='text-2xl font-bold whitespace-nowrap'>
          Chi tiết sản phẩm
        </h1>
        <div className='shrink-0'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/products'>
                  Sản phẩm &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  Chi tiết sản phẩm
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>
      <div className='flex-1 rounded-lg bg-gray-50 p-4 md:col-span-3'>
        {currentStep === 'details' && (
          <div className='rounded-lg bg-white p-4'>
            {/* Form fields for role name, description, etc. */}
            <div className='space-y-4'>
              <h2 className='mb-2 text-xl font-semibold'>Thông tin chi tiết</h2>
              <BasicDetail />
            </div>
          </div>
        )}
        {currentStep === 'media' && (
          <div className='rounded-lg bg-white p-4'>
            <h2 className='mb-2 text-xl font-semibold'>Hình ảnh sản phẩm</h2>
            <Medias />
          </div>
        )}
        {currentStep === 'description' && (
          <div className='h-auto rounded-lg bg-white p-4'>
            <h2 className='mb-2 text-xl font-semibold'>Mô tả sản phẩm</h2>
            <DescriptionProduct />
          </div>
        )}
        {currentStep === 'shipping' && (
          <div className='rounded-lg bg-white p-4'>
            <h2 className='mb-2 text-xl font-semibold'>Thông tin vận chuyển</h2>
            <ShippingDetails />
          </div>
        )}
        {currentStep === 'variants' && (
          <div className='h-auto rounded-lg bg-white p-4'>
            <VariantsManagement />
          </div>
        )}
        <div className='mt-6 flex items-center'>
          <button
            onClick={handleBack}
            disabled={stepOrder.indexOf(currentStep) === 0}
            className={`rounded px-4 py-2 transition-colors ${stepOrder.indexOf(currentStep) === 0 ? 'cursor-not-allowed bg-gray-200 text-[#ff786cff]' : 'bg-white text-[#ff786cff] hover:bg-[#ff786cff]/90'}`}
          >
            Quay lại
          </button>
          {stepOrder.indexOf(currentStep) === stepOrder.length - 1 ? (
            productStatus === 'inactive' ? (
              <button
                onClick={handleActivate}
                className='ml-4 rounded bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700'
              >
                Kích hoạt sản phẩm
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className='ml-4 rounded bg-orange-500 px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]'
              >
                Lưu thay đổi
              </button>
            )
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

export default ProductDetailsPage;
