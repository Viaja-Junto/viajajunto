import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { clearCacheOnSignOut } from '@/services/auth/session';
import { useSessionStore } from '@/stores/useSessionStore';
import { startSession } from '@/test/session';

describe('clearCacheOnSignOut', () => {
  it('apaga o cache quando a sessão acaba, e só nessa hora', () => {
    const queryClient = new QueryClient();
    const unsubscribe = clearCacheOnSignOut(queryClient);

    startSession();
    queryClient.setQueryData(['trips'], ['viagem da Ana']);
    useSessionStore.getState().signIn({ accessToken: 'renovado', expiresIn: 3600 });
    expect(queryClient.getQueryData(['trips'])).toEqual(['viagem da Ana']);

    useSessionStore.getState().signOut();
    expect(queryClient.getQueryData(['trips'])).toBeUndefined();

    unsubscribe();
  });
});
