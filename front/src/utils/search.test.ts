import { describe, expect, it } from 'vitest';
import { searchNonce, searchPath } from '@/utils/search';

describe('searchPath', () => {
  it('leva o termo na URL, ou só a tela quando vazio', () => {
    expect(searchPath(' Porto Alegre ')).toBe('/buscar?q=Porto+Alegre');
    expect(searchPath('  ')).toBe('/buscar');
  });
});

describe('searchNonce', () => {
  it('lê a marca da barra do topo no state da navegação', () => {
    expect(searchNonce({ searchFromBar: 42 })).toBe('42');
    expect(searchNonce(null)).toBe('inicial');
    expect(searchNonce({ outro: 1 })).toBe('inicial');
  });
});
