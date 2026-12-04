import { ApiError } from '@/services/api';

const MESSAGES = {
  network: 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.',
  timeout: 'O servidor demorou para responder. Tente de novo em instantes.',
  server: 'O servidor teve um problema ao carregar. Tente de novo em instantes.',
  'invalid-response': 'O servidor respondeu de um jeito inesperado. Tente de novo em instantes.',
  unknown: 'Algo não saiu como esperado. Tente de novo.',
} as const;

/**
 * Texto por status. A API responde as mensagens em inglês, então a interface nunca mostra o
 * `message` dela: cada tela que precisa de algo mais específico (ex.: login) traduz o status.
 */
const STATUS_MESSAGES: Record<number, string> = {
  401: 'Sua sessão acabou. Entre de novo para continuar.',
  403: 'Você não tem permissão para fazer isso.',
  404: 'Não encontramos o que você procurou. Pode ter sido removido.',
  409: 'Isso já existe ou está em uso.',
  413: 'O arquivo passa de 5 MB. Escolha um menor.',
  422: 'Alguns dados não foram aceitos. Confira e tente de novo.',
};

function getRateLimitMessage(retryAfter: number | null) {
  const wait = retryAfter ? ` em ${retryAfter} segundos` : ' daqui a pouco';
  return `Muitas tentativas. Tente de novo${wait}.`;
}

/** Texto de erro para a interface, a partir do que a API (ou a rede) devolveu. */
function getErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) {
    return MESSAGES.unknown;
  }

  if (error.kind !== 'http') {
    return MESSAGES[error.kind];
  }

  if (error.status === null) {
    return MESSAGES.unknown;
  }

  if (error.status === 429) {
    return getRateLimitMessage(error.retryAfter);
  }

  if (error.status >= 500) {
    return MESSAGES.server;
  }

  return STATUS_MESSAGES[error.status] ?? MESSAGES.unknown;
}

export { getErrorMessage };
