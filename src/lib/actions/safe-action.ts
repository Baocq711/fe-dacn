import { z } from 'zod';
import { toApiClientError } from '@/lib/api/errors';
import type { FieldErrors } from '@/lib/api/types';

export interface ActionState<TData = unknown> {
  ok: boolean;
  statusCode: number;
  message: string;
  data?: TData;
  fieldErrors?: FieldErrors;
  eventId: number;
}

export function createInitialActionState<
  TData = unknown,
>(): ActionState<TData> {
  return {
    ok: false,
    statusCode: 0,
    message: '',
    data: undefined,
    fieldErrors: undefined,
    eventId: 0,
  };
}

function formDataToObject(formData: FormData): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of formData.entries()) {
    const existing = result[key];

    if (existing === undefined) {
      result[key] = value;
      continue;
    }

    if (Array.isArray(existing)) {
      existing.push(value);
      result[key] = existing;
      continue;
    }

    result[key] = [existing, value];
  }

  return result;
}

function zodIssuesToFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'root';

    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }

    fieldErrors[key].push(issue.message);
  }

  return fieldErrors;
}

export function ok<TData = unknown>(
  message: string,
  data?: TData,
  statusCode = 200,
): ActionState<TData> {
  return {
    ok: true,
    statusCode,
    message,
    data,
    eventId: Date.now(),
  };
}

export function fail<TData = unknown>(params: {
  message: string;
  statusCode?: number;
  fieldErrors?: FieldErrors;
  data?: TData;
}): ActionState<TData> {
  return {
    ok: false,
    statusCode: params.statusCode ?? 400,
    message: params.message,
    fieldErrors: params.fieldErrors,
    data: params.data,
    eventId: Date.now(),
  };
}

export function createFormAction<
  TSchema extends z.ZodTypeAny,
  TResult = unknown,
>(
  schema: TSchema,
  handler: (input: z.output<TSchema>) => Promise<ActionState<TResult>>,
) {
  return async (
    _prevState: ActionState<TResult>,
    formData: FormData,
  ): Promise<ActionState<TResult>> => {
    const raw = formDataToObject(formData);
    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
      return fail({
        message: 'Dữ liệu không hợp lệ',
        statusCode: 422,
        fieldErrors: zodIssuesToFieldErrors(parsed.error),
      });
    }

    try {
      return await handler(parsed.data);
    } catch (error) {
      const apiError = toApiClientError(error);

      return fail({
        message: apiError.message,
        statusCode: apiError.statusCode,
        fieldErrors: apiError.fieldErrors,
      });
    }
  };
}
