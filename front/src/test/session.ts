import { useSessionStore } from '@/stores/useSessionStore';

const TEST_TOKEN = 'token-de-teste';

/** Começa o teste já logado, com um token que vale 1 hora. */
function startSession(expiresIn = 3600) {
  useSessionStore.getState().signIn({ accessToken: TEST_TOKEN, expiresIn });
}

function resetSession() {
  useSessionStore.setState({ accessToken: null, expiresAt: null });
  localStorage.clear();
  sessionStorage.clear();
}

export { resetSession, startSession, TEST_TOKEN };
