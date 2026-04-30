import 'server-only';

import { redirect } from 'next/navigation';

import { serverApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import type { ApiEnvelope, ApiRequestOptions } from '@/lib/api/types';

export interface RedirectOnUnauthorizedOptions {
  signInPath?: string;
  nextPath?: string;
}

function buildRedirectTarget(signInPath: string, nextPath?: string): string {
  if (!nextPath) {
    return signInPath;
  }

  const params = new URLSearchParams();
  params.set('next', nextPath);

  return `${signInPath}?${params.toString()}`;
}

export async function serverApiOrRedirect<TData = unknown, TBody = unknown>(
  path: string,
  requestOptions: ApiRequestOptions<TBody> = {},
  authOptions: RedirectOnUnauthorizedOptions = {},
): Promise<ApiEnvelope<TData>> {
  const signInPath = authOptions.signInPath ?? '/sign-in';

  try {
    return await serverApi<TData, TBody>(path, {
      cache: 'no-store',
      ...requestOptions,
    });
  } catch (error) {
    const apiError = toApiClientError(error);

    if (apiError.statusCode === 401) {
      redirect(buildRedirectTarget(signInPath, authOptions.nextPath));
    }

    throw apiError;
  }
}
