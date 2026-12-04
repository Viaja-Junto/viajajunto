import { describe, expect, it } from 'vitest';
import {
  forgetRememberedRedirect,
  getSafeRedirect,
  readRememberedRedirect,
  rememberRedirect,
  withRedirect,
} from '@/utils/redirect';

describe('getSafeRedirect', () => {
  it('aceita caminho interno', () => {
    expect(getSafeRedirect('/viagens/1?aba=roteiro')).toBe('/viagens/1?aba=roteiro');
  });

  it('manda para a Home o que não é caminho interno', () => {
    expect(getSafeRedirect(null)).toBe('/');
    expect(getSafeRedirect('https://site.com')).toBe('/');
    expect(getSafeRedirect('//site.com')).toBe('/');
    expect(getSafeRedirect('/\\site.com')).toBe('/');
  });
});

describe('withRedirect', () => {
  it('leva a rota de volta na query', () => {
    expect(withRedirect('/entrar', '/viagens/1')).toBe('/entrar?voltar=%2Fviagens%2F1');
  });

  it('não leva nada quando a volta é a Home ou não existe', () => {
    expect(withRedirect('/entrar', '/')).toBe('/entrar');
    expect(withRedirect('/entrar', null)).toBe('/entrar');
  });
});

describe('rememberRedirect', () => {
  it('guarda a rota até ser esquecida', () => {
    rememberRedirect('/viagens/1');
    expect(readRememberedRedirect()).toBe('/viagens/1');

    forgetRememberedRedirect();
    expect(readRememberedRedirect()).toBe('/');
  });

  it('guarda só caminho interno', () => {
    rememberRedirect('https://site.com');
    expect(readRememberedRedirect()).toBe('/');
  });
});
