import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api';
import { createQueryClient, shouldRetry } from '@/services/queryClient';

describe('shouldRetry', () => {
  it('não repete erro 4xx, nem 429', () => {
    expect(shouldRetry(0, new ApiError({ status: 404 }))).toBe(false);
    expect(shouldRetry(0, new ApiError({ status: 429, retryAfter: 10 }))).toBe(false);
  });

  it('repete uma vez erro 5xx e falha de rede', () => {
    expect(shouldRetry(0, new ApiError({ status: 503 }))).toBe(true);
    expect(shouldRetry(0, new ApiError({ kind: 'network' }))).toBe(true);
    expect(shouldRetry(1, new ApiError({ kind: 'network' }))).toBe(false);
  });

  it('não repete timeout, resposta fora do contrato nem erro que não é da API', () => {
    expect(shouldRetry(0, new ApiError({ kind: 'timeout' }))).toBe(false);
    expect(shouldRetry(0, new ApiError({ kind: 'invalid-response' }))).toBe(false);
    expect(shouldRetry(0, new Error('bug'))).toBe(false);
  });
});

describe('createQueryClient', () => {
  it('usa os padrões do app', () => {
    const { queries, mutations } = createQueryClient().getDefaultOptions();

    expect(queries).toMatchObject({
      retry: shouldRetry,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      networkMode: 'always',
    });
    expect(mutations).toMatchObject({ networkMode: 'always' });
  });
});
