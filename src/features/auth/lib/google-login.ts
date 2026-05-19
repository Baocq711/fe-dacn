/**
 * Trigger Google OAuth login bằng cách redirect tới BFF.
 *
 * Backend xử lý `GET /api/v1/auth/google?redirectUri=...` rồi redirect sang Google.
 * Sau khi Google callback về `/auth/google/callback`, backend set cookie rồi redirect
 * tiếp về `redirectUri` (mặc định FRONTEND_URL).
 */
const GOOGLE_OAUTH_PATH = '/api/backend/v1/auth/google';

export function startGoogleLogin(redirectUri?: string): void {
  if (typeof window === 'undefined') return;

  const params = new URLSearchParams();
  if (redirectUri) {
    params.set('redirectUri', redirectUri);
  }
  const qs = params.toString();
  window.location.href = qs
    ? `${GOOGLE_OAUTH_PATH}?${qs}`
    : GOOGLE_OAUTH_PATH;
}
