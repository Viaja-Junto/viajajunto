import { delay } from 'msw';
import { http, HttpResponse } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ApiError, api } from '@/services/api';
import { apiUrl, server } from '@/test/server';

const itemsSchema = z.array(z.object({ id: z.number() }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('api', () => {
  it('devolve a resposta validada e manda só os parâmetros definidos', async () => {
    let receivedUrl = '';
    server.use(
      http.get(apiUrl('/items'), ({ request }) => {
        receivedUrl = request.url;
        return HttpResponse.json([{ id: 1, extra: 'descartado' }]);
      })
    );

    const data = await api.get('/items', {
      schema: itemsSchema,
      params: { limit: 5, q: undefined, active: true },
    });

    expect(data).toEqual([{ id: 1 }]);
    expect(new URL(receivedUrl).search).toBe('?limit=5&active=true');
  });

  it('manda o corpo em JSON com o método certo', async () => {
    let received: { method: string; type: string | null; body: unknown } | null = null;
    server.use(
      http.all(apiUrl('/items'), async ({ request }) => {
        received = {
          method: request.method,
          type: request.headers.get('Content-Type'),
          body: await request.json(),
        };
        return HttpResponse.json({ id: 2 });
      })
    );

    const schema = z.object({ id: z.number() });

    await expect(api.post('/items', { schema, body: { name: 'Gramado' } })).resolves.toEqual({
      id: 2,
    });
    expect(received).toEqual({
      method: 'POST',
      type: 'application/json',
      body: { name: 'Gramado' },
    });

    await api.put('/items', { schema, body: {} });
    expect(received).toMatchObject({ method: 'PUT' });

    await api.patch('/items', { schema, body: {} });
    expect(received).toMatchObject({ method: 'PATCH' });
  });

  it('aceita o 204 sem corpo', async () => {
    server.use(http.delete(apiUrl('/items/1'), () => new HttpResponse(null, { status: 204 })));

    await expect(api.delete('/items/1', { schema: z.undefined() })).resolves.toBeUndefined();
  });

  it('transforma o erro da API em ApiError com a lista de mensagens', async () => {
    server.use(
      http.get(apiUrl('/invalid'), () =>
        HttpResponse.json(
          { statusCode: 422, message: ['name é obrigatório', 'limit deve ser <= 20'], error: 'x' },
          { status: 422 }
        )
      )
    );

    const error = await api
      .get('/invalid', { schema: itemsSchema })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      kind: 'http',
      status: 422,
      messages: ['name é obrigatório', 'limit deve ser <= 20'],
      message: 'name é obrigatório',
      retryAfter: null,
    });
  });

  it('lê o Retry-After do 429', async () => {
    server.use(
      http.get(apiUrl('/limited'), () =>
        HttpResponse.json(
          { statusCode: 429, message: 'Too Many Requests', error: 'Too Many Requests' },
          { status: 429, headers: { 'Retry-After': '42' } }
        )
      )
    );

    await expect(api.get('/limited', { schema: itemsSchema })).rejects.toMatchObject({
      status: 429,
      messages: ['Too Many Requests'],
      retryAfter: 42,
    });
  });

  it('aceita erro fora do formato da API', async () => {
    server.use(http.get(apiUrl('/broken'), () => new HttpResponse('Bad Gateway', { status: 502 })));

    await expect(api.get('/broken', { schema: itemsSchema })).rejects.toMatchObject({
      kind: 'http',
      status: 502,
      messages: [],
      message: 'ApiError 502',
    });
  });

  it('recusa resposta fora do schema e mostra o motivo no console em dev', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get(apiUrl('/items'), () => HttpResponse.json([{ id: 'um' }])));

    await expect(api.get('/items', { schema: itemsSchema })).rejects.toMatchObject({
      kind: 'invalid-response',
      status: null,
    });
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('Resposta fora do contrato em /items')
    );
  });

  it('recusa resposta que não é JSON', async () => {
    server.use(http.get(apiUrl('/items'), () => new HttpResponse('<html>', { status: 200 })));

    await expect(api.get('/items', { schema: itemsSchema })).rejects.toMatchObject({
      kind: 'invalid-response',
      status: 200,
    });
  });

  it('cancela a requisição que passa do tempo limite', async () => {
    server.use(
      http.get(apiUrl('/slow'), async () => {
        await delay(200);
        return HttpResponse.json([]);
      })
    );

    await expect(api.get('/slow', { schema: itemsSchema, timeoutMs: 20 })).rejects.toMatchObject({
      kind: 'timeout',
      status: null,
      message: 'ApiError timeout',
    });
  });

  it('marca como falha de rede quando não chega ao servidor', async () => {
    server.use(http.get(apiUrl('/offline'), () => HttpResponse.error()));

    await expect(api.get('/offline', { schema: itemsSchema })).rejects.toMatchObject({
      kind: 'network',
      status: null,
    });
  });

  it('deixa passar o cancelamento pedido por quem chamou', async () => {
    server.use(
      http.get(apiUrl('/slow'), async () => {
        await delay(200);
        return HttpResponse.json([]);
      })
    );
    const controller = new AbortController();

    const pending = api.get('/slow', { schema: itemsSchema, signal: controller.signal });
    controller.abort();

    const error = await pending.catch((caught: unknown) => caught);
    expect(error).not.toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ name: 'AbortError' });
  });
});
