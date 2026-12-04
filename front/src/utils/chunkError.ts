const CHUNK_ERROR_PATTERNS = [
  'Failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'Importing a module script failed',
  'Unable to preload CSS',
];

/** Erro ao baixar o código de uma página: em geral, saiu um deploy novo com a aba aberta. */
function isChunkLoadError(error: unknown) {
  return (
    error instanceof Error &&
    CHUNK_ERROR_PATTERNS.some((pattern) => error.message.includes(pattern))
  );
}

export { isChunkLoadError };
