'use client';

import AttributeForm from '@/features/product/components/attribute-form';
import { Button } from '@/components/ui/button';
import DetailForm from '@/features/product/components/detail-form';
import MediaForm from '@/features/product/components/media-form';
import NavigatePanel from '@/features/product/components/navigate-panel';
import ShippingForm from '@/features/product/components/shipping-form';
import ProductPricingForm from '@/features/product/components/pricing-form';
import React, { useEffect, useState } from 'react';

const steps = [
  { id: 'general', label: 'General Information', completed: true },
  { id: 'media', label: 'Media', completed: true },
  // { id: 'pricing', label: 'Pricing', completed: true },
  { id: 'shipping', label: 'Shipping', completed: true },
  { id: 'attributes', label: 'Attributes', completed: true },
];

const AddProductPage = () => {
  const [currentStep, setCurrentStep] = useState<string>('general');

  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    general: React.useRef<HTMLDivElement>(null),
    media: React.useRef<HTMLDivElement>(null),
    // pricing: React.useRef<HTMLDivElement>(null),
    shipping: React.useRef<HTMLDivElement>(null),
    attributes: React.useRef<HTMLDivElement>(null),
  };

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
    const target = sectionRefs[stepId]?.current;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      {
        root: null,
        rootMargin: '-120px 0px -60% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );
    Object.entries(sectionRefs).forEach(([id, ref]) => {
      if (ref.current) {
        ref.current.dataset.stepId = id;
        observer.observe(ref.current);
      }
    });
    return () => observer.disconnect();
  }, []);

  return (
    <main className='max-w-8xl mx-auto mt-6 rounded-lg bg-white px-4 py-6 sm:px-6 lg:px-8'>
      <div className='flex gap-6'>
        <div className='flex-1 border-r pr-6'>
          <div className='space-y-6'>
            <div
              ref={(el) => {
                sectionRefs.general.current = el;
              }}
              data-step-id='general'
              className='pb-9'
            >
              <DetailForm />
            </div>
            <div
              ref={(el) => {
                sectionRefs.media.current = el;
              }}
              data-step-id='media'
              // className='border-t'
            >
              <MediaForm />
            </div>
            {/* <div
              ref={sectionRefs.pricing}
              data-step-id='pricing'
            >
              <ProductPricingForm />
            </div> */}
            <div
              ref={(el) => {
                sectionRefs.shipping.current = el;
              }}
              data-step-id='shipping'
            >
              <ShippingForm />
            </div>
            <div
              ref={(el) => {
                sectionRefs.attributes.current = el;
              }}
              data-step-id='attributes'
            >
              <AttributeForm />
            </div>
            <div className='flex justify-end'>
              <Button
                type='submit'
                className='bg-primary text-primary-foreground hover:bg-primary/90'
              >
                Save Product
              </Button>
            </div>
          </div>
        </div>
        <div className='sticky top-24 w-48 flex-shrink-0 self-start'>
          <NavigatePanel
            steps={steps}
            currentStep={currentStep}
            onStepClick={handleStepClick}
          />
        </div>
      </div>
    </main>
  );
};

export default AddProductPage;
