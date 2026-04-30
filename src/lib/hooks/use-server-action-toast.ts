'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { ActionState } from '@/lib/actions/safe-action';

export function useServerActionToast<TData>(
  state: ActionState<TData>,
  options?: {
    successMessage?: string;
    errorMessage?: string;
    disableSuccessToast?: boolean;
    disableErrorToast?: boolean;
  },
) {
  const lastEventIdRef = useRef<number>(0);

  useEffect(() => {
    if (!state.eventId || state.eventId === lastEventIdRef.current) {
      return;
    }

    lastEventIdRef.current = state.eventId;

    if (state.ok) {
      if (!options?.disableSuccessToast) {
        toast.success(options?.successMessage ?? state.message);
      }
      return;
    }

    if (!options?.disableErrorToast && state.message) {
      toast.error(options?.errorMessage ?? state.message);
    }
  }, [state, options]);
}
