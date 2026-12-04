import { accessTokenSchema } from '@/services/auth/schemas';
import type { AccessToken } from '@/services/auth/types';

type AuthFragment = { status: 'success'; token: AccessToken } | { status: 'error' };

/**
 * Lê o retorno do login com Google: `#access_token=...&token_type=Bearer&expires_in=3600`,
 * ou `#error=google_sign_in_failed`. Qualquer coisa fora disso conta como erro.
 */
function parseAuthFragment(hash: string): AuthFragment {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const result = accessTokenSchema.safeParse({
    accessToken: params.get('access_token'),
    tokenType: params.get('token_type'),
    expiresIn: Number(params.get('expires_in')),
  });

  return result.success ? { status: 'success', token: result.data } : { status: 'error' };
}

export { parseAuthFragment };
export type { AuthFragment };
