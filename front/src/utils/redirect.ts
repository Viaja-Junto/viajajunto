import { REDIRECT_PARAM, ROUTES } from '@/constants/routes';

/**
 * Rota de volta depois do login. Só aceita caminho interno ("/viagens/1"): endereço externo
 * ou "//site.com" cai na Home, para ninguém usar o link de login para mandar a pessoa a outro site.
 */
function getSafeRedirect(value: string | null) {
  if (!value?.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return ROUTES.home;
  }

  return value;
}

/** Endereço de uma rota de auth (login, cadastro) levando a rota de volta, se houver. */
function withRedirect(path: string, redirectTo: string | null) {
  if (!redirectTo || redirectTo === ROUTES.home) {
    return path;
  }

  return `${path}?${new URLSearchParams({ [REDIRECT_PARAM]: redirectTo }).toString()}`;
}

const PENDING_REDIRECT_KEY = 'viajajunto:redirect';

/** Guarda a rota de volta antes de sair do app (login com Google), para usar no retorno. */
function rememberRedirect(redirectTo: string | null) {
  sessionStorage.setItem(PENDING_REDIRECT_KEY, getSafeRedirect(redirectTo));
}

/** Lê a rota guardada por `rememberRedirect`, sem apagar. */
function readRememberedRedirect() {
  return getSafeRedirect(sessionStorage.getItem(PENDING_REDIRECT_KEY));
}

function forgetRememberedRedirect() {
  sessionStorage.removeItem(PENDING_REDIRECT_KEY);
}

export {
  forgetRememberedRedirect,
  getSafeRedirect,
  readRememberedRedirect,
  rememberRedirect,
  withRedirect,
};
