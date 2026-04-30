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

function isBodyAllowed(method: string): boolean {
  return method !== 'GET' && method !== 'HEAD';
}

async function getRouteParams(
  context: ProxyRouteContext,
): Promise<RouteParams> {
  return Promise.resolve(context.params);
}

function buildUpstreamUrl(request: NextRequest, pathSegments: string[]): URL {
  const pathname = `/${pathSegments.join('/')}`;
  const upstreamUrl = new URL(pathname, API_URL);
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
