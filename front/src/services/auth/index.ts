import { z } from 'zod';
import { API_URL, api } from '@/services/api';
import { currentUserSchema } from '@/services/auth/schemas';

function getCurrentUser(signal?: AbortSignal) {
  return api.get('/auth/me', { schema: currentUserSchema, signal });
}

/** Encerra todas as sessões da conta, em qualquer dispositivo. */
function logout() {
  return api.post('/auth/logout', { schema: z.undefined() });
}

/** Login com Google: navegação de página inteira, nunca `fetch` (o back redireciona ao Google). */
function getGoogleSignInUrl() {
  return `${API_URL}/auth/google`;
}

export { getCurrentUser, getGoogleSignInUrl, logout };
