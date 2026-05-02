'use client';

import React from 'react';
import { CheckCircle, Archive, Send, Truck, Home } from 'lucide-react';

type Step = {
  key: string;
  title: string;
  date?: string;
  icon?: React.ReactNode;
};

function defaultIcon(key: string, className = 'w-4 h-4') {
  switch (key) {
    case 'ordered':
      return <CheckCircle className={className} />;
    case 'processed':
      return <Archive className={className} />;
    case 'shipped':
      return <Send className={className} />;
    case 'out_for_delivery':
      return <Truck className={className} />;
    case 'delivered':
      return <Home className={className} />;
    default:
      return <CheckCircle className={className} />;
  }
}

export default function ProgressBar({
  steps: propSteps,
  current: propCurrent = 0,
  onChange,
  timeline,
  fullSteps: customFullSteps,
}: {
  steps?: Step[];
  current?: number;
  onChange?: (index: number) => void;
  timeline?: Array<{ status: string; timestamp?: string }>;
  fullSteps?: string[];
}) {
  const canonicalFullSteps = customFullSteps ?? [
    'Order Placed',
    'Payment Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
  ];

  let computedSteps: Step[] = propSteps ?? [];
  let computedCurrent = propCurrent;

  if (timeline && Array.isArray(timeline)) {
    const tl = timeline || [];
    computedSteps = canonicalFullSteps.map((title) => {
      const found = tl.find(
        (t) => t.status.toLowerCase() === title.toLowerCase(),
      );
      return {
        key: title.toLowerCase().replace(/\s+/g, '_'),
        title,
        date:
          found && found.timestamp
            ? new Date(found.timestamp).toLocaleString()
            : undefined,
      };
    });

    computedCurrent = Math.max(
      0,
      computedSteps.reduce((acc, s, idx) => (s.date ? idx : acc), 0),
    );
  }

  const total = computedSteps.length || 1;
  const edgeOffsetPercent = 50 / total;

  // fraction for overlay width (0-1)
  const fraction =
    total > 1 ? Math.min(computedCurrent, total - 1) / (total - 1) : 1;

  return (
    <div className='w-full overflow-visible md:overflow-x-auto'>
      <div className='flex w-full justify-center py-6'>
        <div className='relative w-full md:w-max md:min-w-[320px]'>
          <div
            className='pointer-events-none absolute top-5 z-0 h-0.5 md:top-6'
            style={{
              left: `${edgeOffsetPercent}%`,
              right: `${edgeOffsetPercent}%`,
              transform: 'translateY(-50%)',
            }}
          >
            <div className='relative h-full w-full bg-gray-200'>
              <div
                className='bg-primary absolute top-0 left-0 h-full'
                style={{ width: `${fraction * 100}%` }}
              />
            </div>
          </div>

          <div className='relative z-10 flex w-full items-start justify-between md:w-max md:items-center md:justify-center'>
            {computedSteps.map((step, idx) => {
              const isCurrent = idx === computedCurrent;
              const filled = idx <= computedCurrent;
              return (
                <div
                  key={step.key}
                  className='flex min-w-0 flex-1 flex-col items-center px-1 text-center md:flex-none md:px-6'
                >
                  <div className='relative z-10 flex items-center justify-center'>
                    <div
                      onClick={() => onChange && onChange(idx)}
                      className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all md:h-12 md:w-12 ${
                        filled
                          ? 'bg-primary text-white'
                          : 'border border-gray-200 bg-white text-gray-500'
                      } ${isCurrent ? 'ring-primary/40 ring-4' : ''}`}
                    >
                      <div className='flex size-4 items-center justify-center md:size-4'>
                        {step.icon ??
                          defaultIcon(
                            step.key,
                            filled
                              ? 'w-5 h-5 text-white md:w-6 md:h-6'
                              : 'w-5 h-5 text-gray-500',
                          )}
                      </div>
                    </div>
                  </div>

                  <div className='mt-2 w-full px-1'>
                    <div className='text-xs font-medium break-words text-gray-800 md:text-sm'>
                      {step.title}
                    </div>
                    {step.date && (
                      <div className='mt-1 text-[11px] break-words text-gray-500 md:text-xs'>
                        {step.date}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
