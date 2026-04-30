import type { ApiEnvelope, ApiErrorPayload, FieldErrors } from './types';

export class ApiClientError extends Error {
  statusCode: number;
  code?: string;
  details?: unknown;
  fieldErrors?: FieldErrors;
  raw?: unknown;

  constructor(params: {
    message: string;
    statusCode: number;
    code?: string;
    details?: unknown;
    fieldErrors?: FieldErrors;
    raw?: unknown;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.details = params.details;
    this.fieldErrors = params.fieldErrors;
    this.raw = params.raw;
  }

  static fromEnvelope<TData = unknown>(
    envelope: ApiEnvelope<TData, ApiErrorPayload>,
    fallbackStatusCode?: number,
  ): ApiClientError {
    return new ApiClientError({
      message: envelope.message || 'Request failed',
      statusCode: envelope.statusCode || fallbackStatusCode || 500,
      code: envelope.error?.code,
      details: envelope.error?.details ?? envelope.error,
      fieldErrors: envelope.error?.fields,
      raw: envelope,
    });
  }
}

export function isNextInternalError(
  error: unknown,
): error is Error & { digest: string } {
  return (
    error instanceof Error &&
    'digest' in error &&
    typeof (error as Record<string, unknown>).digest === 'string'
  );
}

export function toApiClientError(error: unknown): ApiClientError {
  if (isNextInternalError(error)) {
    throw error;
  }

  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof Error) {
    return new ApiClientError({
      message: error.message,
      statusCode: 500,
      raw: error,
    });
  }

  return new ApiClientError({
    message: 'Đã có lỗi xảy ra',
    statusCode: 500,
    raw: error,
  });
}
