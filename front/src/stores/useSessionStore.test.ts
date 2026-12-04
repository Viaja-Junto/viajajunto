import { afterEach, describe, expect, it, vi } from 'vitest';
import { getActiveToken, SESSION_STORAGE_KEY, useSessionStore } from '@/stores/useSessionStore';

afterEach(() => {
  vi.useRealTimers();
});

describe('useSessionStore', () => {
  it('guarda o token e quando ele expira', () => {
    vi.useFakeTimers({ now: new Date('2026-12-03T12:00:00Z') });

    useSessionStore.getState().signIn({ accessToken: 'abc', expiresIn: 3600 });

    expect(useSessionStore.getState()).toMatchObject({
      accessToken: 'abc',
      expiresAt: new Date('2026-12-03T13:00:00Z').getTime(),
    });
  });

  it('persiste só o token e a expiração', () => {
    useSessionStore.getState().signIn({ accessToken: 'abc', expiresIn: 60 });

    const stored = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) ?? '{}');
    expect(Object.keys(stored.state)).toEqual(['accessToken', 'expiresAt']);
  });

  it('limpa a sessão ao sair', () => {
    useSessionStore.getState().signIn({ accessToken: 'abc', expiresIn: 60 });
    useSessionStore.getState().signOut();

    expect(useSessionStore.getState()).toMatchObject({ accessToken: null, expiresAt: null });
  });
});

describe('getActiveToken', () => {
  it('devolve o token enquanto ele vale', () => {
    expect(getActiveToken({ accessToken: 'abc', expiresAt: 2000 }, 1000)).toBe('abc');
  });

  it('trata token vencido ou ausente como sem sessão', () => {
    expect(getActiveToken({ accessToken: 'abc', expiresAt: 1000 }, 1000)).toBeNull();
    expect(getActiveToken({ accessToken: null, expiresAt: null })).toBeNull();
  });
});
