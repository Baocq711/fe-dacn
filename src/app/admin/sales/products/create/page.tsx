'use client';

import AttributeForm from '@/features/product/components/attribute-form';
import { Button } from '@/components/ui/button';
import DetailForm from '@/features/product/components/detail-form';
import MediaForm from '@/features/product/components/media-form';
import NavigatePanel from '@/features/product/components/navigate-panel';
import ShippingForm from '@/features/product/components/shipping-form';
import React, { useEffect, useRef, useState } from 'react';

const steps = [
  { id: 'general', label: 'General Information', completed: true },
  { id: 'media', label: 'Media', completed: true },
  // { id: 'pricing', label: 'Pricing', completed: true },
  { id: 'shipping', label: 'Shipping', completed: true },
  { id: 'attributes', label: 'Attributes', completed: true },
];

const AddProductPage = () => {
  const [currentStep, setCurrentStep] = useState<string>('general');

  const generalRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  // const pricingRef = useRef<HTMLDivElement | null>(null);
  const shippingRef = useRef<HTMLDivElement | null>(null);
  const attributesRef = useRef<HTMLDivElement | null>(null);

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
    // const target = sectionRefs[stepId]?.current;
    let target: HTMLDivElement | null = null;
    switch (stepId) {
      case 'general':
        target = generalRef.current;
        break;
      case 'media':
        target = mediaRef.current;
        break;
      // case 'pricing':
      //   target = pricingRef.current;
      //   break;
      case 'shipping':
        target = shippingRef.current;
        break;
      case 'attributes':
        target = attributesRef.current;
        break;
    }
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
    // Object.entries(sectionRefs).forEach(([id, ref]) => {
    //   if (ref.current) {
    //     ref.current.dataset.stepId = id;
    //     observer.observe(ref.current);
    //   }
    // });
    if (generalRef.current) {
      generalRef.current.dataset.stepId = 'general';
      observer.observe(generalRef.current);
    }
    if (mediaRef.current) {
      mediaRef.current.dataset.stepId = 'media';
      observer.observe(mediaRef.current);
    }
    // if (pricingRef.current) {
    //   pricingRef.current.dataset.stepId = 'pricing';
    //   observer.observe(pricingRef.current);
    // }
    if (shippingRef.current) {
      shippingRef.current.dataset.stepId = 'shipping';
      observer.observe(shippingRef.current);
    }
    if (attributesRef.current) {
      attributesRef.current.dataset.stepId = 'attributes';
      observer.observe(attributesRef.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <main className='max-w-8xl mx-auto mt-6 rounded-lg bg-white px-4 py-6 sm:px-6 lg:px-8'>
      <div className='flex gap-6'>
        <div className='flex-1 border-r pr-6'>
          <div className='space-y-6'>
            <div
              ref={(el) => {
                generalRef.current = el;
              }}
              data-step-id='general'
              className='pb-9'
            >
              <DetailForm />
            </div>
            <div
              ref={(el) => {
                mediaRef.current = el;
              }}
              data-step-id='media'
              // className='border-t'
            >
              <MediaForm />
            </div>
            {/* <div
              ref={pricingRef}
              data-step-id='pricing'
            >
              <ProductPricingForm />
            </div> */}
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
        <div className='sticky top-24 w-48 shrink-0 self-start'>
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
