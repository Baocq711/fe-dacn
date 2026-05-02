'use client';

import { useEffect, useRef } from 'react';
import { Check, CircleCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
  id: string;
  label: string;
  completed?: boolean;
}

interface NavigatePanelProps {
  steps: Step[];
  currentStep: string;
  onStepClick?: (stepId: string) => void;
  mobileHorizontal?: boolean;
}

const NavigatePanel = ({
  steps,
  currentStep,
  onStepClick,
  mobileHorizontal = false,
}: NavigatePanelProps) => {
  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);
  const stepRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!mobileHorizontal) return;
    const activeStepElement = stepRefs.current[currentStep];
    if (!activeStepElement) return;

    activeStepElement.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [currentStep, mobileHorizontal]);

  return (
    <div
      className={cn(
        'rounded-lg bg-white p-4',
        mobileHorizontal
          ? 'w-full overflow-x-auto md:overflow-visible'
          : 'w-50 space-y-4',
      )}
    >
      <div
        className={cn(
          mobileHorizontal &&
            'flex min-w-max gap-2 md:min-w-0 md:flex-col md:gap-0 md:space-y-4',
        )}
      >
        {steps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isFilled = index <= currentStepIndex;

          return (
            <button
              key={step.id}
              ref={(element) => {
                stepRefs.current[step.id] = element;
              }}
              onClick={() => onStepClick?.(step.id)}
              className={cn(
                mobileHorizontal
                  ? 'flex items-center gap-2 rounded-full border px-3 py-1.5 text-left whitespace-nowrap transition-colors md:w-full md:gap-3 md:rounded-lg md:border-0 md:border-l-4 md:px-3 md:py-2'
                  : 'flex items-center gap-3 rounded-lg border-l-4 px-3 py-2 text-left transition-colors',
                'hover:bg-gray-50',
                isActive
                  ? mobileHorizontal
                    ? 'border-primary text-primary bg-primary/5 font-medium md:bg-transparent'
                    : 'text-primary border-l-primary font-medium'
                  : mobileHorizontal
                    ? 'border-gray-200 text-gray-600 md:border-l-transparent'
                    : 'border-l-transparent',
              )}
            >
              {isFilled ? (
                <div
                  className={cn(
                    'border-primary bg-primary flex shrink-0 items-center justify-center rounded-full border-2',
                    mobileHorizontal ? 'h-5 w-5 md:h-6 md:w-6' : 'h-6 w-6',
                  )}
                >
                  <Check
                    className={cn(
                      'text-white',
                      mobileHorizontal ? 'h-3 w-3 md:h-4 md:w-4' : 'h-4 w-4',
                    )}
                  />
                </div>
              ) : (
                <CircleCheck
                  className={cn(
                    'text-gray-400',
                    mobileHorizontal ? 'h-5 w-5 md:h-6 md:w-6' : 'size-6',
                  )}
                />
              )}
              <span className={cn('text-sm', !isActive && 'text-gray-600')}>
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default NavigatePanel;
