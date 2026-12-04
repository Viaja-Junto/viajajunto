import { useEffect } from 'react';
import { useSessionStore } from '@/stores/useSessionStore';

/**
 * O maior atraso que o `setTimeout` aceita (~24,8 dias). Acima disso o navegador dispara na hora,
 * e a sessão acabaria logo depois de começar.
 */
const MAX_TIMEOUT_MS = 2_147_483_647;

/** Encerra a sessão no momento em que o token vence, sem esperar a próxima requisição dar 401. */
function useSessionExpiry() {
  const expiresAt = useSessionStore((state) => state.expiresAt);
  const signOut = useSessionStore((state) => state.signOut);

  useEffect(() => {
    if (!expiresAt) {
      return undefined;
    }

    const delay = Math.max(0, expiresAt - Date.now());

    // Token que vale mais que o limite do timer: o vencimento fica para o 401 da API.
    if (delay > MAX_TIMEOUT_MS) {
      return undefined;
    }

    const timeoutId = window.setTimeout(signOut, delay);
    return () => window.clearTimeout(timeoutId);
  }, [expiresAt, signOut]);
}

export { useSessionExpiry };
