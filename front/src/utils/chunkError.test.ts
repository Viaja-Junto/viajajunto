import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from '@/utils/chunkError';

describe('isChunkLoadError', () => {
  it('reconhece a falha ao baixar o código de uma página', () => {
    expect(
      isChunkLoadError(
        new TypeError('Failed to fetch dynamically imported module: /assets/NotFound-abc.js')
      )
    ).toBe(true);
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
  });

  it('ignora outros erros', () => {
    expect(isChunkLoadError(new TypeError('x is undefined'))).toBe(false);
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(false);
  });
});
