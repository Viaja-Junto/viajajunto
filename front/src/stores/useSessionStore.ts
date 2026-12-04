import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SessionTokens {
  accessToken: string;
  /** Segundos até expirar, como a API devolve (`expiresIn`). */
  expiresIn: number;
}

interface SessionState {
  accessToken: string | null;
  /** Momento em que o token expira (ms desde a época). */
  expiresAt: number | null;
  signIn: (tokens: SessionTokens) => void;
  signOut: () => void;
}

const SESSION_STORAGE_KEY = 'viajajunto:session';

/**
 * Sessão do usuário: só o token e quando ele expira. Os dados do usuário vêm de `/auth/me`
 * pelo React Query (`useCurrentUser`), nunca daqui.
 */
const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      expiresAt: null,
      signIn: ({ accessToken, expiresIn }) =>
        set({ accessToken, expiresAt: Date.now() + expiresIn * 1000 }),
      signOut: () => set({ accessToken: null, expiresAt: null }),
    }),
    {
      name: SESSION_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ accessToken, expiresAt }) => ({ accessToken, expiresAt }),
    }
  )
);

type SessionSnapshot = Pick<SessionState, 'accessToken' | 'expiresAt'>;

/** Token que ainda vale agora. Token vencido conta como sem sessão. */
function getActiveToken({ accessToken, expiresAt }: SessionSnapshot, now = Date.now()) {
  return accessToken && expiresAt && expiresAt > now ? accessToken : null;
}

/** O usuário está logado (com token válido)? */
function useIsAuthenticated() {
  return useSessionStore((state) => getActiveToken(state) !== null);
}

export { getActiveToken, SESSION_STORAGE_KEY, useIsAuthenticated, useSessionStore };
export type { SessionTokens };
