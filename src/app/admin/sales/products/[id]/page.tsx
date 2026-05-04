'use client';

import { useState, useEffect, use, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import NavigatePanel from '@/features/product/components/navigate-panel';
import BasicDetail from '@/features/product/components/BasicDetail';
import Medias from '@/features/product/components/Medias';
import DescriptionProduct from '@/features/product/components/DescriptionProduct';
import VariantsManagement from '@/features/product/components/Variants';
import ShippingDetails from '@/features/product/components/Shipping';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import type { Product, Variant } from '@/features/product/types/product.types';
import { fetchProductById } from '@/features/product/services/product.service';
import { updateProductAction } from '@/features/product/actions/update-product.action';

const steps = [
  { id: 'details', label: 'Thông tin cơ bản' },
  { id: 'media', label: 'Hình ảnh' },
  { id: 'description', label: 'Mô tả' },
  { id: 'shipping', label: 'Vận chuyển' },
  { id: 'variants', label: 'Biến thể' },
];

const stepOrder = steps.map((s) => s.id);

function ProductDetailsContent({ productId }: { productId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currentStep, setCurrentStep] = useState(
    () => searchParams?.get('step') ?? 'details',
  );

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sp = searchParams?.get('step');
    setCurrentStep(sp ?? 'details');
  }, [searchParams]);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    fetchProductById(productId)
      .then((res) => {
        if (res) {
          setProduct(res.product);
          setVariants(res.variants ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
    const params = new URLSearchParams(searchParams?.toString());
    params.set('step', stepId);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleBack = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx > 0) handleStepClick(stepOrder[idx - 1]);
  };

  const handleContinue = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx < stepOrder.length - 1) handleStepClick(stepOrder[idx + 1]);
  };

  const handleActivate = async () => {
    if (!product) return;
    const result = await updateProductAction(product.productId, {
      isActive: true,
    });
    if (result.success) {
      toast.success('Sản phẩm đã được kích hoạt');
      setProduct((p) => (p ? { ...p, isActive: true } : p));
    } else {
      toast.error(result.message);
    }
  };

  const handleDeactivate = async () => {
    if (!product) return;
    const result = await updateProductAction(product.productId, {
      isActive: false,
    });
    if (result.success) {
      toast.success('Sản phẩm đã bị ẩn');
      setProduct((p) => (p ? { ...p, isActive: false } : p));
    } else {
      toast.error(result.message);
    }
  };

  const isLastStep = stepOrder.indexOf(currentStep) === stepOrder.length - 1;
  const isFirstStep = stepOrder.indexOf(currentStep) === 0;

  if (loading) {
    return (
      <div className='mx-6 mt-8 rounded-lg bg-white p-6 shadow-md'>
        <p className='text-gray-500'>Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className='mt-8 mr-6 ml-6 grid grid-cols-1 gap-6 rounded-lg bg-white p-6 shadow-md md:grid-cols-4'>
      <div className='flex w-full items-center justify-between md:col-span-4'>
        <h1 className='text-2xl font-bold whitespace-nowrap'>
          {product?.name ?? 'Chi tiết sản phẩm'}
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
            <h2 className='mb-4 text-xl font-semibold'>Thông tin chi tiết</h2>
            <BasicDetail product={product} />
          </div>
        )}
        {currentStep === 'media' && (
          <div className='rounded-lg bg-white p-4'>
            <h2 className='mb-4 text-xl font-semibold'>Hình ảnh sản phẩm</h2>
            <Medias
              product={product}
              onImagesUpdated={(images) =>
                setProduct((p) => (p ? { ...p, images } : p))
              }
            />
          </div>
        )}
        {currentStep === 'description' && (
          <div className='h-auto rounded-lg bg-white p-4'>
            <h2 className='mb-4 text-xl font-semibold'>Mô tả sản phẩm</h2>
            <DescriptionProduct product={product} />
          </div>
        )}
        {currentStep === 'shipping' && (
          <div className='rounded-lg bg-white p-4'>
            <h2 className='mb-4 text-xl font-semibold'>Thông tin vận chuyển</h2>
            <ShippingDetails />
          </div>
        )}
        {currentStep === 'variants' && (
          <div className='h-auto rounded-lg bg-white p-4'>
            <VariantsManagement
              product={product}
              variants={variants}
              onVariantsChanged={setVariants}
            />
          </div>
        )}

        <div className='mt-6 flex items-center gap-3'>
          <button
            onClick={handleBack}
            disabled={isFirstStep}
            className={`rounded px-4 py-2 transition-colors ${isFirstStep ? 'cursor-not-allowed bg-gray-200 text-gray-400' : 'border border-[#ff786cff] bg-white text-[#ff786cff] hover:bg-[#ff786cff]/10'}`}
          >
            Quay lại
          </button>

          {isLastStep ? (
            <div className='flex gap-2'>
              {product?.isActive ? (
                <button
                  onClick={handleDeactivate}
                  className='rounded bg-gray-500 px-4 py-2 text-white transition-colors hover:bg-gray-600'
                >
                  Ẩn sản phẩm
                </button>
              ) : (
                <button
                  onClick={handleActivate}
                  className='rounded bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700'
                >
                  Kích hoạt sản phẩm
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={handleContinue}
              className='rounded bg-[#ff786cff] px-4 py-2 text-white transition-colors hover:bg-[#ff786cff]/90'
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
}

const ProductDetailsPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className='mx-6 mt-8 rounded-lg bg-white p-6 shadow-md'>
          <p className='text-gray-500'>Đang tải...</p>
        </div>
      }
    >
      <ProductDetailsContent productId={id} />
    </Suspense>
  );
};

export default ProductDetailsPage;
