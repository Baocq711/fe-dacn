// src/lib/api/client.ts
'use client';

import { apiFetch } from './core';
import type { ApiEnvelope, ApiRequestOptions } from './types';

function normalizeProxyPath(path: string): string {
  if (path.startsWith('/api/backend/')) {
    return path;
  }

  if (path.startsWith('/')) {
    return `/api/backend${path}`;
  }

  return `/api/backend/${path}`;
}

export async function clientApi<TData = unknown, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiEnvelope<TData>> {
  return apiFetch<TData, TBody>(normalizeProxyPath(path), {
    ...options,
    cache: 'no-store',
  });
}
