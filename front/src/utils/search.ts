import { ROUTES } from '@/constants/routes';

/** Tela de busca com o termo (`/buscar?q=gramado`), ou só a tela quando não há termo. */
function searchPath(term: string) {
  const q = term.trim();
  return q ? `${ROUTES.search}?${new URLSearchParams({ q }).toString()}` : ROUTES.search;
}

/**
 * Marca que a busca veio da barra do topo (`state.searchFromBar`). Muda a cada envio, para a tela
 * de busca recomeçar com o termo novo mesmo se já estava aberta.
 */
function searchNonce(state: unknown) {
  if (typeof state === 'object' && state !== null && 'searchFromBar' in state) {
    return String(state.searchFromBar);
  }

  return 'inicial';
}

export { searchNonce, searchPath };
