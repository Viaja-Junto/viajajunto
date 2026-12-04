import { describe, expect, it } from 'vitest';
import { demoCallbackPath, secondsLeft } from '@/utils/demoLogin';

/** Como o back assina: base64url, sem `=`. */
function b64(value: object) {
  return btoa(JSON.stringify(value)).replace(/=+$/, '').replaceAll('+', '-').replaceAll('/', '_');
}

function tokenExpiringAt(exp: number) {
  return `${b64({ alg: 'HS256' })}.${b64({ sub: 'u1', exp })}.assinatura`;
}

describe('demoLogin', () => {
  it('lê quantos segundos o token ainda vale', () => {
    expect(secondsLeft(tokenExpiringAt(1_000_600), 1_000_000_000)).toBe(600);
    expect(secondsLeft(tokenExpiringAt(10), 1_000_000_000)).toBe(0);
    expect(secondsLeft('nao-e-um-jwt')).toBe(0);
  });

  it('lê o token real da demo, com "-" e "_" do base64url', () => {
    // Payload com "?" e ">" no meio: em base64url eles viram "_" e "-".
    const token = `x.${b64({ sub: '??>>', exp: 1_000_600 })}.y`;
    expect(token).toMatch(/[-_]/);
    expect(secondsLeft(token, 1_000_000_000)).toBe(600);
  });

  it('monta o retorno do login com o token no fragmento', () => {
    const token = tokenExpiringAt(1_000_600);
    expect(demoCallbackPath(token, 1_000_000_000)).toBe(
      `/auth/callback#access_token=${encodeURIComponent(token)}&token_type=Bearer&expires_in=600`
    );
  });
});
