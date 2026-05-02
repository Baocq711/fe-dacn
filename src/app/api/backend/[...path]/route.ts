import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { syncAuthCookiesFromUpstreamToResponse } from '@/lib/auth/upstream-cookies';
import { API_URL } from '@/lib/env';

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

async function proxyHandler(
  request: NextRequest,
  context: ProxyRouteContext,
): Promise<NextResponse> {
  const { path = [] } = await getRouteParams(context);
  const upstreamUrl = buildUpstreamUrl(request, path);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('host');
  requestHeaders.delete('content-length');

  const upstreamResponse = await fetch(upstreamUrl, {
    method: request.method,
    headers: requestHeaders,
    body: isBodyAllowed(request.method)
      ? await request.arrayBuffer()
      : undefined,
    cache: 'no-store',
    redirect: 'manual',
  });

  const response = new NextResponse(
    request.method === 'HEAD' ? null : upstreamResponse.body,
    {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
    },
  );

  copyUpstreamHeadersToResponse(upstreamResponse, response);
  syncAuthCookiesFromUpstreamToResponse(response, upstreamResponse.headers);

  return response;
}

export const GET = proxyHandler;
export const POST = proxyHandler;
export const PUT = proxyHandler;
export const PATCH = proxyHandler;
export const DELETE = proxyHandler;
export const HEAD = proxyHandler;
export const OPTIONS = proxyHandler;
