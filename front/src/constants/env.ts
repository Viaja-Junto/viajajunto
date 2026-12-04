import { z } from 'zod';

/** Usada só fora da produção (dev e testes), para rodar sem `.env`. */
const LOCAL_API_URL = 'http://localhost:3000/api';

/**
 * Tira as barras do fim da URL (`https://api.com/api/` vira `https://api.com/api`). Sem regex: o
 * SonarQube aponta `/\/+$/` como expressão que pode ficar lenta com muitas barras seguidas.
 */
function withoutTrailingSlashes(url: string) {
  let end = url.length;

  while (end > 0 && url[end - 1] === '/') {
    end -= 1;
  }

  return url.slice(0, end);
}

const envSchema = z.object({
  VITE_API_URL: z
    .url({ message: 'VITE_API_URL precisa ser uma URL, ex.: https://api.viajajunto.com/api' })
    .transform(withoutTrailingSlashes),
  /** O back responde 503 em /auth/google quando o Google não está configurado: aí o botão some. */
  VITE_GOOGLE_AUTH_ENABLED: z
    .stringbool({ error: 'VITE_GOOGLE_AUTH_ENABLED precisa ser true ou false' })
    .default(false),
  /**
   * Token da conta de demonstração, gravado pelos scripts do monorepo (`scripts/lib.sh`). Com ele,
   * a tela de login mostra "Entrar na conta de demonstração". Fora dos ambientes de demo, vazio.
   */
  VITE_DEMO_TOKEN: z.string().optional(),
});

type Env = z.infer<typeof envSchema>;

/** Valida as variáveis na carga do app: configuração errada quebra na hora, com a causa. */
function parseEnv(source: Record<string, unknown>, isProduction: boolean): Env {
  const result = envSchema.safeParse({
    VITE_API_URL: source.VITE_API_URL || (isProduction ? undefined : LOCAL_API_URL),
    VITE_GOOGLE_AUTH_ENABLED: source.VITE_GOOGLE_AUTH_ENABLED || undefined,
    VITE_DEMO_TOKEN: source.VITE_DEMO_TOKEN || undefined,
  });

  if (!result.success) {
    throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

const env = parseEnv(import.meta.env, import.meta.env.PROD);

export { env, parseEnv };
