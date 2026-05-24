'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import AttributeForm from '@/features/product/components/attribute-form';
import DetailForm from '@/features/product/components/detail-form';
import MediaForm from '@/features/product/components/media-form';
import NavigatePanel from '@/features/product/components/navigate-panel';
import ShippingForm from '@/features/product/components/shipping-form';
import VariantsDraftForm, {
  type VariantInputs,
} from '@/features/product/components/variants-draft-form';
import { createProductAction } from '@/features/product/actions/create-product.action';
import {
  combinationKey,
  generateAttributeCombinations,
} from '@/features/product/lib/attribute-groups';
import { createProductSchema } from '@/features/product/schemas/create-product.schema';

const steps = [
  { id: 'general', label: 'Thông tin chung', completed: false },
  { id: 'media', label: 'Hình ảnh', completed: false },
  { id: 'shipping', label: 'Vận chuyển', completed: false },
  { id: 'attributes', label: 'Thuộc tính', completed: false },
  { id: 'variants', label: 'Biến thể', completed: false },
];

const AddProductPage = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<string>('general');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [attributes, setAttributes] = useState<Record<string, string>>({});
  const [variantInputs, setVariantInputs] = useState<
    Record<string, VariantInputs>
  >({});
  const [submitting, setSubmitting] = useState(false);

  const generalRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const shippingRef = useRef<HTMLDivElement | null>(null);
  const attributesRef = useRef<HTMLDivElement | null>(null);
  const variantsRef = useRef<HTMLDivElement | null>(null);

  const form = useForm({
    resolver: zodResolver(createProductSchema),
    defaultValues: { name: '', description: '', basePrice: 0, categoryId: '' },
  });

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
    const map: Record<string, React.MutableRefObject<HTMLDivElement | null>> = {
      general: generalRef,
      media: mediaRef,
      shipping: shippingRef,
      attributes: attributesRef,
      variants: variantsRef,
    };
    map[stepId]?.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target) {
          const id = (visible[0].target as HTMLElement).dataset.stepId;
          if (id) setCurrentStep(id);
        }
      },
      { rootMargin: '-120px 0px -60% 0px', threshold: [0, 0.25, 0.5] },
    );

    const pairs: Array<
      [React.MutableRefObject<HTMLDivElement | null>, string]
    > = [
      [generalRef, 'general'],
      [mediaRef, 'media'],
      [shippingRef, 'shipping'],
      [attributesRef, 'attributes'],
      [variantsRef, 'variants'],
    ];

    for (const [ref, id] of pairs) {
      if (ref.current) {
        ref.current.dataset.stepId = id;
        observer.observe(ref.current);
      }
    }

    return () => observer.disconnect();
  }, []);

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    const combinations = generateAttributeCombinations(attributes);
    const variantsPayload =
      combinations.length > 0
        ? combinations.map((combo, idx) => {
            const key = combinationKey(combo);
            const data = variantInputs[key] ?? {
              price: values.basePrice,
              stock: 0,
              images: [],
            };
            const attrParts = Object.values(combo);
            return {
              sku: `${values.name.trim()}-${idx + 1}`,
              name: `${values.name.trim()} ${attrParts.join(' / ')}`,
              price: data.price,
              stock: data.stock,
              images: data.images.length > 0 ? data.images : undefined,
              attributes: combo,
            };
          })
        : undefined;

    const result = await createProductAction({
      name: values.name,
      description: values.description || undefined,
      basePrice: values.basePrice,
      categoryId: values.categoryId || undefined,
      images: imageUrls.length > 0 ? imageUrls : undefined,
      attributes: Object.keys(attributes).length > 0 ? attributes : undefined,
      variants: variantsPayload,
    });
    setSubmitting(false);

    if (result.ok && result.data) {
      toast.success(result.message);
      router.push(`/admin/sales/products/${result.data.productId}`);
    } else {
      toast.error(result.message);
    }
  });

  return (
    <main className='max-w-8xl mx-auto mt-6 rounded-lg bg-white px-4 py-6 sm:px-6 lg:px-8'>
      <div className='mb-6 flex items-start justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>
            Thêm sản phẩm mới
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Điền thông tin để tạo sản phẩm mới trong hệ thống.
          </p>
        </div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/dashboard'>Admin</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href='/admin/sales/products'>
                Sản phẩm
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className='font-semibold'>
                Thêm mới
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <FormProvider {...form}>
        <form onSubmit={onSubmit}>
          <div className='flex gap-6'>
            <div className='flex-1 space-y-0 border-r pr-6'>
              <div
                ref={(el) => {
                  generalRef.current = el;
                }}
                data-step-id='general'
                className='pb-6'
              >
                <DetailForm />
              </div>

              <div
                ref={(el) => {
                  mediaRef.current = el;
                }}
                data-step-id='media'
              >
                <MediaForm
                  value={imageUrls}
                  onChange={setImageUrls}
                />
              </div>

              <div
                ref={(el) => {
                  shippingRef.current = el;
                }}
                data-step-id='shipping'
              >
                <ShippingForm />
              </div>

              <div
                ref={(el) => {
                  attributesRef.current = el;
                }}
                data-step-id='attributes'
              >
                <AttributeForm
                  value={attributes}
                  onChange={setAttributes}
                />
              </div>

              <div
                ref={(el) => {
                  variantsRef.current = el;
                }}
                data-step-id='variants'
              >
                <VariantsDraftForm
                  value={variantInputs}
                  onChange={setVariantInputs}
                  productAttributes={attributes}
                  basePrice={Number(form.watch('basePrice')) || 0}
                />
              </div>

              <div className='flex justify-end py-6'>
                <Button
                  type='submit'
                  disabled={submitting}
                  className='bg-primary text-primary-foreground hover:bg-primary/90 px-8'
                >
                  {submitting && (
                    <Loader2 className='mr-2 size-4 animate-spin' />
                  )}
                  Tạo sản phẩm
                </Button>
              </div>
            </div>

            <div className='sticky top-24 w-48 shrink-0 self-start'>
              <NavigatePanel
                steps={steps}
                currentStep={currentStep}
                onStepClick={handleStepClick}
              />
            </div>
          </div>
        </form>
      </FormProvider>
    </main>
  );
};

export default AddProductPage;
