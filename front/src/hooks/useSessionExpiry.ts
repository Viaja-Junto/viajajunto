import { useEffect } from 'react';
import { useSessionStore } from '@/stores/useSessionStore';

/** Encerra a sessão no momento em que o token vence, sem esperar a próxima requisição dar 401. */
function useSessionExpiry() {
  const expiresAt = useSessionStore((state) => state.expiresAt);
  const signOut = useSessionStore((state) => state.signOut);

  useEffect(() => {
    if (!expiresAt) {
      return undefined;
    }

    const timeoutId = window.setTimeout(signOut, Math.max(0, expiresAt - Date.now()));
    return () => window.clearTimeout(timeoutId);
  }, [expiresAt, signOut]);
}

export { useSessionExpiry };
