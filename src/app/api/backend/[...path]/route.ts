import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { refreshSessionByCookie } from '@/lib/auth/refresh';
import { AUTH_COOKIE_NAMES } from '@/lib/auth/session';
import { syncAuthCookiesFromUpstreamToResponse } from '@/lib/auth/upstream-cookies';
import { API_URL } from '@/lib/env';

const AUTH_SKIP_REFRESH_PATHS = [
  'auth/sign-in',
  'auth/sign-up',
  'auth/sign-out',
  'auth/refresh-token',
];

type RouteParams = {
  path?: string[];
};

type ProxyRouteContext = {
  params: Promise<RouteParams>;
};

const BACKEND_API_PREFIX = ['api', 'v1'] as const;

function isBodyAllowed(method: string): boolean {
  return method !== 'GET' && method !== 'HEAD';
}

async function getRouteParams(
  context: ProxyRouteContext,
): Promise<RouteParams> {
  return Promise.resolve(context.params);
}

function removeEmptyPathSegments(pathname: string): string[] {
  return pathname.split('/').filter(Boolean);
}

function hasSuffix(source: string[], suffix: readonly string[]): boolean {
  if (source.length < suffix.length) {
    return false;
  }

  return suffix.every(
    (segment, index) =>
      source[source.length - suffix.length + index] === segment,
  );
}

function buildUpstreamBaseUrl(): URL {
  const upstreamBaseUrl = new URL(API_URL);
  const basePathSegments = removeEmptyPathSegments(upstreamBaseUrl.pathname);

  if (!hasSuffix(basePathSegments, BACKEND_API_PREFIX)) {
    if (hasSuffix(basePathSegments, ['api'])) {
      basePathSegments.push('v1');
    } else {
      basePathSegments.push(...BACKEND_API_PREFIX);
    }
  }

  upstreamBaseUrl.pathname = `/${basePathSegments.join('/')}/`;
  upstreamBaseUrl.search = '';
  upstreamBaseUrl.hash = '';

  return upstreamBaseUrl;
}

function normalizeBackendPathSegments(pathSegments: string[]): string[] {
  if (pathSegments[0] === 'api' && pathSegments[1] === 'v1') {
    return pathSegments.slice(2);
  }

  if (pathSegments[0] === 'v1') {
    return pathSegments.slice(1);
  }

  return pathSegments;
}

function buildUpstreamUrl(request: NextRequest, pathSegments: string[]): URL {
  const upstreamBaseUrl = buildUpstreamBaseUrl();
  const normalizedPathSegments = normalizeBackendPathSegments(pathSegments);
  const relativePathname = normalizedPathSegments
    .map(encodeURIComponent)
    .join('/');
  const upstreamUrl = new URL(relativePathname, upstreamBaseUrl);

  upstreamUrl.search = request.nextUrl.search;

  return upstreamUrl;
}

function copyUpstreamHeadersToResponse(
  upstreamResponse: Response,
  response: NextResponse,
): void {
  upstreamResponse.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') {
      return;
    }

    response.headers.set(key, value);
  });
}

function buildUpstreamCookieHeader(
  originalCookie: string,
  accessToken: string,
  refreshToken?: string,
): string {
  const parts = originalCookie
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const updated = new Map<string, string>();
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex < 0) continue;
    const name = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    updated.set(name, value);
  }

  updated.set(AUTH_COOKIE_NAMES.accessToken, encodeURIComponent(accessToken));

  if (refreshToken !== undefined) {
    updated.set(
      AUTH_COOKIE_NAMES.refreshToken,
      encodeURIComponent(refreshToken),
    );
  }

  return Array.from(updated.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}

function isAuthSkipPath(pathSegments: string[]): boolean {
  const normalized = normalizeBackendPathSegments(pathSegments).join('/');
  return AUTH_SKIP_REFRESH_PATHS.some((p) => normalized.startsWith(p));
}

async function forwardToUpstream(
  upstreamUrl: URL,
  method: string,
  headers: Headers,
  body: ArrayBuffer | null,
): Promise<Response> {
  return fetch(upstreamUrl, {
    method,
    headers,
    body: body !== null ? body : undefined,
    cache: 'no-store',
    redirect: 'manual',
  });
}

function buildProxyResponse(
  upstreamResponse: Response,
  method: string,
): NextResponse {
  const response = new NextResponse(
    method === 'HEAD' ? null : upstreamResponse.body,
    {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
    },
  );
  copyUpstreamHeadersToResponse(upstreamResponse, response);
  syncAuthCookiesFromUpstreamToResponse(response, upstreamResponse.headers);
  return response;
}

async function proxyHandler(
  request: NextRequest,
  context: ProxyRouteContext,
): Promise<NextResponse> {
  const { path = [] } = await getRouteParams(context);
  const upstreamUrl = buildUpstreamUrl(request, path);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('host');
  requestHeaders.delete('content-length');

  const body = isBodyAllowed(request.method)
    ? await request.arrayBuffer()
    : null;

  const upstreamResponse = await forwardToUpstream(
    upstreamUrl,
    request.method,
    requestHeaders,
    body,
  );

  // Attempt one silent refresh + retry on 401
  if (upstreamResponse.status === 401 && !isAuthSkipPath(path)) {
    const refreshToken = request.cookies.get(
      AUTH_COOKIE_NAMES.refreshToken,
    )?.value;

    if (refreshToken) {
      const refreshed = await refreshSessionByCookie(refreshToken);

      if (refreshed) {
        const originalCookie = requestHeaders.get('cookie') ?? '';
        const newCookie = buildUpstreamCookieHeader(
          originalCookie,
          refreshed.accessToken,
          refreshed.refreshToken,
        );

        const retryHeaders = new Headers(requestHeaders);
        retryHeaders.set('cookie', newCookie);

        const retryResponse = await forwardToUpstream(
          upstreamUrl,
          request.method,
          retryHeaders,
          body,
        );

        const response = buildProxyResponse(retryResponse, request.method);
        // Also forward the new auth cookies from the refresh response
        syncAuthCookiesFromUpstreamToResponse(
          response,
          refreshed.responseHeaders,
        );
        return response;
      }
    }
  }

  return buildProxyResponse(upstreamResponse, request.method);
}

export const GET = proxyHandler;
export const POST = proxyHandler;
export const PUT = proxyHandler;
export const PATCH = proxyHandler;
export const DELETE = proxyHandler;
export const HEAD = proxyHandler;
export const OPTIONS = proxyHandler;
