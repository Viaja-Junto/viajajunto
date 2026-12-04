import { describe, expect, it } from 'vitest';
import { parseAuthFragment } from '@/utils/authFragment';

describe('parseAuthFragment', () => {
  it('lê o token do retorno do Google', () => {
    expect(parseAuthFragment('#access_token=abc&token_type=Bearer&expires_in=3600')).toEqual({
      status: 'success',
      token: { accessToken: 'abc', tokenType: 'Bearer', expiresIn: 3600 },
    });
  });

  it('trata erro e fragmento incompleto como falha', () => {
    expect(parseAuthFragment('#error=google_sign_in_failed')).toEqual({ status: 'error' });
    expect(parseAuthFragment('#access_token=abc')).toEqual({ status: 'error' });
    expect(parseAuthFragment('')).toEqual({ status: 'error' });
  });
});
