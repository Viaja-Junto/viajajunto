/** Tempo máximo de uma requisição. Passou disso, ela é cancelada e vira `ApiError` do tipo `timeout`. */
const REQUEST_TIMEOUT_MS = 15_000;

/** Quantas vezes o React Query repete uma leitura que falhou por rede ou erro 5xx. */
const MAX_QUERY_RETRIES = 1;

/** Por quanto tempo uma leitura é considerada atual e não é buscada de novo. */
const QUERY_STALE_TIME_MS = 30_000;

export { MAX_QUERY_RETRIES, QUERY_STALE_TIME_MS, REQUEST_TIMEOUT_MS };
