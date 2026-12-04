import axios, {
  isAxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
  type Method,
} from 'axios';
import { z } from 'zod';
import { env } from '@/constants/env';
import { REQUEST_TIMEOUT_MS } from '@/constants/http';
import { getActiveToken, useSessionStore } from '@/stores/useSessionStore';

const API_URL = env.VITE_API_URL;

type QueryParams = Record<string, string | number | boolean | undefined>;

interface RequestOptions<Schema extends z.ZodType> {
  /** Schema da resposta (`services/<dominio>/schemas.ts`). Resposta fora dele vira `ApiError`. */
  schema: Schema;
  params?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  /** Cancelamento de quem chamou (o React Query passa o dele). */
  signal?: AbortSignal;
  /** Sobrescreve o `REQUEST_TIMEOUT_MS` (ex.: upload de foto). */
  timeoutMs?: number;
}

type ReadOptions<Schema extends z.ZodType> = Omit<RequestOptions<Schema>, 'body'>;

const apiErrorBodySchema = z.object({
  statusCode: z.number(),
  message: z.union([z.string(), z.array(z.string())]),
});

/**
 * - `http`: a API respondeu com erro (`status` preenchido).
 * - `timeout`: passou do tempo limite sem resposta.
 * - `network`: não chegou ao servidor (sem internet, CORS, API fora do ar).
 * - `invalid-response`: a API respondeu, mas fora do schema (contrato quebrado).
 */
type ApiErrorKind = 'http' | 'timeout' | 'network' | 'invalid-response';

interface ApiErrorInit {
  kind?: ApiErrorKind;
  status?: number | null;
  messages?: string[];
  retryAfter?: number | null;
}

class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** Status HTTP. `null` quando não houve resposta de erro (`timeout` e `network`). */
  readonly status: number | null;
  readonly messages: string[];
  /** Segundos do header `Retry-After` (429). */
  readonly retryAfter: number | null;

  constructor({ kind = 'http', status = null, messages = [], retryAfter = null }: ApiErrorInit) {
    super(messages[0] ?? `ApiError ${status ?? kind}`);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.messages = messages;
    this.retryAfter = retryAfter;
  }
}

/** Corpo de erro da API (`{ statusCode, message }`), se vier nesse formato. */
function parseErrorMessages(data: unknown) {
  const text = typeof data === 'string' ? data : '';
  const parsed = apiErrorBodySchema.safeParse(safeJson(text));
  return parsed.success ? [parsed.data.message].flat() : [];
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function toHttpError(response: AxiosResponse) {
  const retryAfter = Number(response.headers['retry-after']) || null;
  return new ApiError({
    status: response.status,
    messages: parseErrorMessages(response.data),
    retryAfter,
  });
}

interface FailureContext {
  callerSignal: AbortSignal | undefined;
  timeout: AbortSignal;
}

/**
 * Falha do Axios → erro do app. Cancelamento pedido por quem chamou (ex.: React Query) segue como
 * `AbortError`; o resto vira `ApiError`.
 */
function toRequestError(error: unknown, { callerSignal, timeout }: FailureContext): unknown {
  if (callerSignal?.aborted) {
    return callerSignal.reason;
  }

  if (timeout.aborted) {
    return new ApiError({ kind: 'timeout' });
  }

  if (isAxiosError(error) && error.response) {
    return toHttpError(error.response);
  }

  return new ApiError({ kind: 'network' });
}

/** O corpo chega como texto: 204 vira `undefined` e o que não for JSON vira `invalid-response`. */
function readBody(response: AxiosResponse<string>) {
  if (response.status === 204 || response.data === '') {
    return undefined;
  }

  try {
    return JSON.parse(response.data) as unknown;
  } catch {
    throw new ApiError({ kind: 'invalid-response', status: response.status });
  }
}

function parseBody<Schema extends z.ZodType>(schema: Schema, body: unknown, path: string) {
  const result = schema.safeParse(body);

  if (!result.success) {
    if (import.meta.env.DEV) {
      console.error(`Resposta fora do contrato em ${path}:\n${z.prettifyError(result.error)}`);
    }

    throw new ApiError({ kind: 'invalid-response' });
  }

  return result.data;
}

/** Marca da requisição que levou token: só ela, ao receber 401, encerra a sessão. */
const SENT_TOKEN = Symbol('sentToken');

type TrackedConfig = InternalAxiosRequestConfig & { [SENT_TOKEN]?: boolean };

/**
 * Cliente Axios da API. O corpo vem como texto e é validado pelo schema aqui (e não pelo
 * `transformResponse` do Axios), para resposta fora do contrato virar `ApiError`.
 */
const client = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  responseType: 'text',
  transformResponse: [(data: unknown) => data],
});

// Manda o token da sessão, se houver um válido.
client.interceptors.request.use((config: TrackedConfig) => {
  const token = getActiveToken(useSessionStore.getState());

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
    config[SENT_TOKEN] = true;
  }

  return config;
});

/**
 * 401 numa requisição que levou token: a sessão acabou (expirou ou saiu em outro dispositivo).
 * Limpar a sessão já basta: as rotas protegidas mandam para o login, com a rota de volta.
 * 401 sem token (ex.: senha errada no login) é só um erro do formulário.
 */
client.interceptors.response.use(undefined, (error: unknown) => {
  const config: TrackedConfig | undefined = isAxiosError(error) ? error.config : undefined;

  if (isAxiosError(error) && error.response?.status === 401 && config?.[SENT_TOKEN]) {
    useSessionStore.getState().signOut();
  }

  return Promise.reject(error);
});

async function request<Schema extends z.ZodType>(
  method: Method,
  path: string,
  options: RequestOptions<Schema>
): Promise<z.output<Schema>> {
  const { schema, params, body, headers, signal, timeoutMs = REQUEST_TIMEOUT_MS } = options;
  // O tempo limite é um AbortSignal, como o cancelamento: os dois cancelam a requisição.
  const timeout = AbortSignal.timeout(timeoutMs);

  const response = await client
    .request<string>({
      method,
      url: path,
      params,
      data: body,
      headers,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    .catch((error: unknown) => {
      throw toRequestError(error, { callerSignal: signal, timeout });
    });

  return parseBody(schema, readBody(response), path);
}

const api = {
  get: <Schema extends z.ZodType>(path: string, options: ReadOptions<Schema>) =>
    request('GET', path, options),
  post: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('POST', path, options),
  put: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('PUT', path, options),
  patch: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('PATCH', path, options),
  delete: <Schema extends z.ZodType>(path: string, options: ReadOptions<Schema>) =>
    request('DELETE', path, options),
};

export { API_URL, ApiError, api };
export type { ApiErrorKind, QueryParams };
