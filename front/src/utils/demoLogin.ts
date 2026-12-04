import { ROUTES } from '@/constants/routes';

/** O JWT usa base64url (`-` e `_`, sem `=`); o `atob` só lê base64 comum. */
function decodeBase64Url(part: string) {
  return atob(part.replaceAll('-', '+').replaceAll('_', '/'));
}

/** Segundos que o token ainda vale, lidos do `exp` do JWT. Token ilegível: zero. */
function secondsLeft(token: string, now = Date.now()) {
  try {
    const payload: unknown = JSON.parse(decodeBase64Url(token.split('.')[1] ?? ''));
    const exp =
      typeof payload === 'object' && payload !== null && 'exp' in payload ? payload.exp : 0;
    return Math.max(0, Math.floor(Number(exp) - now / 1000));
  } catch {
    return 0;
  }
}

/**
 * Caminho do retorno do login com o token da conta de demonstração, no mesmo formato que o back
 * usa depois do Google (`/auth/callback#access_token=...`). A tela de retorno salva a sessão.
 */
function demoCallbackPath(token: string, now = Date.now()) {
  const params = new URLSearchParams({
    access_token: token,
    token_type: 'Bearer',
    expires_in: String(secondsLeft(token, now)),
  });
  return `${ROUTES.authCallback}#${params.toString()}`;
}

export { demoCallbackPath, secondsLeft };
