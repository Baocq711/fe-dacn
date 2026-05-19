'use client';

import { ApiRequestError } from '@/lib/api/http';
import { showAuthDialog } from '@/lib/auth/auth-dialog';

export const AUTH_REQUIRED_MESSAGE =
  'Bạn cần là thành viên để thực hiện hành động này';

export function isAuthRequiredError(error: unknown): error is ApiRequestError {
  return (
    error instanceof ApiRequestError &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

export function showAuthRequiredToast(): void {
  // kept name as-is for compatibility; open the global auth dialog instead
  showAuthDialog();
}