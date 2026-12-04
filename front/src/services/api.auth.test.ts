import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { api } from '@/services/api';
import { useSessionStore } from '@/stores/useSessionStore';
import { apiUrl, server } from '@/test/server';
import { startSession, TEST_TOKEN } from '@/test/session';

const schema = z.object({ ok: z.boolean() });

function captureAuthorization() {
  const received: { authorization: string | null } = { authorization: null };
  server.use(
    http.get(apiUrl('/private'), ({ request }) => {
      received.authorization = request.headers.get('Authorization');
      return HttpResponse.json({ ok: true });
    })
  );
  return received;
}

describe('api com sessão', () => {
  it('manda o token quando há sessão', async () => {
    startSession();
    const received = captureAuthorization();

    await api.get('/private', { schema });

    expect(received.authorization).toBe(`Bearer ${TEST_TOKEN}`);
  });

  it('não manda token vencido nem sem sessão', async () => {
    const received = captureAuthorization();

    await api.get('/private', { schema });
    expect(received.authorization).toBeNull();

    useSessionStore.setState({ accessToken: 'vencido', expiresAt: Date.now() - 1 });
    await api.get('/private', { schema });
    expect(received.authorization).toBeNull();
  });

  it('encerra a sessão quando a API recusa o token', async () => {
    startSession();
    server.use(
      http.get(apiUrl('/private'), () =>
        HttpResponse.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 })
      )
    );

    await expect(api.get('/private', { schema })).rejects.toMatchObject({ status: 401 });
    expect(useSessionStore.getState().accessToken).toBeNull();
  });

  it('não mexe na sessão em outros erros', async () => {
    startSession();
    server.use(http.get(apiUrl('/private'), () => new HttpResponse(null, { status: 403 })));

    await expect(api.get('/private', { schema })).rejects.toMatchObject({ status: 403 });
    expect(useSessionStore.getState().accessToken).toBe(TEST_TOKEN);
  });
});
