import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/constants/env';

describe('parseEnv', () => {
  it('usa a URL informada, sem barra no fim', () => {
    expect(parseEnv({ VITE_API_URL: 'https://api.viajajunto.com/api/' }, true)).toEqual({
      VITE_API_URL: 'https://api.viajajunto.com/api',
      VITE_GOOGLE_AUTH_ENABLED: false,
    });
  });

  it('tira várias barras do fim e mantém as do meio', () => {
    expect(
      parseEnv({ VITE_API_URL: 'https://api.viajajunto.com/v1/api///' }, true).VITE_API_URL
    ).toBe('https://api.viajajunto.com/v1/api');
  });

  it('cai na API local fora da produção', () => {
    expect(parseEnv({}, false).VITE_API_URL).toBe('http://localhost:3000/api');
  });

  it('quebra na produção sem a URL da API', () => {
    expect(() => parseEnv({}, true)).toThrow(/Variáveis de ambiente inválidas[\s\S]*VITE_API_URL/);
  });

  it('liga o login com Google só com "true"', () => {
    expect(parseEnv({ VITE_GOOGLE_AUTH_ENABLED: 'true' }, false).VITE_GOOGLE_AUTH_ENABLED).toBe(
      true
    );
    expect(parseEnv({ VITE_GOOGLE_AUTH_ENABLED: 'false' }, false).VITE_GOOGLE_AUTH_ENABLED).toBe(
      false
    );
    expect(() => parseEnv({ VITE_GOOGLE_AUTH_ENABLED: 'sim' }, false)).toThrow(
      /VITE_GOOGLE_AUTH_ENABLED precisa ser true ou false/
    );
  });

  it('quebra com URL inválida', () => {
    expect(() => parseEnv({ VITE_API_URL: 'localhost' }, false)).toThrow(
      /VITE_API_URL precisa ser uma URL/
    );
  });
});
