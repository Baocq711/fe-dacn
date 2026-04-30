export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD';

type QueryPrimitive = string | number | boolean | null | undefined;
export type QueryValue = QueryPrimitive | QueryPrimitive[];
export type QueryParams = Record<string, QueryValue>;

export type FieldErrors = Record<string, string[]>;

export interface ApiErrorPayload {
  code?: string;
  details?: unknown;
  fields?: FieldErrors;
  [key: string]: unknown;
}

export interface ApiEnvelope<TData = unknown, TError = ApiErrorPayload> {
  statusCode: number;
  message: string;
  data?: TData;
  error?: TError;
}

export interface ApiRequestOptions<TBody = unknown> {
  method?: ApiMethod;
  headers?: HeadersInit;
  query?: QueryParams;
  body?: TBody;
  timeoutMs?: number;
  baseUrl?: string;
  cache?: RequestCache;
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
  signal?: AbortSignal;
}
