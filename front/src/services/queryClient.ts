import { QueryClient } from '@tanstack/react-query';
import { MAX_QUERY_RETRIES, QUERY_STALE_TIME_MS } from '@/constants/http';
import { ApiError } from '@/services/api';

/**
 * Repete só o que pode dar certo na segunda tentativa: falha de rede e erro 5xx.
 * - 4xx (incluindo 429) é resposta definitiva da API.
 * - Timeout já fez o usuário esperar `REQUEST_TIMEOUT_MS`; quem decide tentar de novo é ele.
 */
function shouldRetry(failureCount: number, error: unknown) {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }

  if (!(error instanceof ApiError)) {
    return false;
  }

  return error.kind === 'network' || (error.status !== null && error.status >= 500);
}

/** Cliente com os padrões do app. Os testes usam o mesmo, só sem repetição. */
function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        staleTime: QUERY_STALE_TIME_MS,
        refetchOnWindowFocus: false,
        // Sem internet a requisição falha e mostra o ErrorState, em vez de ficar no skeleton
        // esperando a conexão voltar. Ao reconectar, o React Query busca de novo sozinho.
        networkMode: 'always',
      },
      mutations: {
        networkMode: 'always',
      },
    },
  });
}

const queryClient = createQueryClient();

export { createQueryClient, queryClient, shouldRetry };
