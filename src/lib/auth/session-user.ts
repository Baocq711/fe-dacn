import 'server-only';

import { redirect } from 'next/navigation';

import { serverApi } from '@/lib/api/server';
import { toApiClientError } from '@/lib/api/errors';
import { USER_ENDPOINTS } from '@/lib/auth/session';

export interface DefaultSessionUser {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  [key: string]: unknown;
}

type MeResponseData<TUser> = TUser | { user: TUser };

function unwrapUser<TUser>(
  data: MeResponseData<TUser> | undefined,
): TUser | null {
  if (!data) {
    return null;
  }

  if (typeof data === 'object' && data !== null && 'user' in data) {
    return (data as { user?: TUser }).user ?? null;
  }

  return data as TUser;
}

function buildRedirectTarget(loginPath: string, nextPath?: string): string {
  if (!nextPath) {
    return loginPath;
  }

  const params = new URLSearchParams();
  params.set('next', nextPath);

  return `${loginPath}?${params.toString()}`;
}

export async function getOptionalSessionUser<TUser = DefaultSessionUser>(
  mePath = USER_ENDPOINTS.me,
): Promise<TUser | null> {
  try {
    const response = await serverApi<MeResponseData<TUser>>(mePath, {
      method: 'GET',
      cache: 'no-store',
    });

    console.log('response: ', unwrapUser(response.data))

    return unwrapUser(response.data);
  } catch (error) {
    const apiError = toApiClientError(error);
    if (apiError.statusCode === 401) {
      return null;
    }

    throw apiError;
  }
}

export async function getRequiredSessionUser<TUser = DefaultSessionUser>(
  mePath = USER_ENDPOINTS.me,
  options: {
    loginPath?: string;
    nextPath?: string;
  } = {},
): Promise<TUser> {
  const user = await getOptionalSessionUser<TUser>(mePath);

  if (user) {
    return user;
  }

  return redirect(
    buildRedirectTarget(options.loginPath ?? '/sign-in', options.nextPath),
  );
}
