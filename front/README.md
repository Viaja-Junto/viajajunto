# ViajaJunto - Front-end

Aplicação web do projeto ViajaJunto. Consome a API do back dos colegas, o [viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server) (contrato no README dele e no Swagger em `http://localhost:3000/docs`).

## Stack

- React + Vite + TypeScript (strict, alias `@/` → `src/`), com o React Compiler
- Tailwind CSS v4 com os tokens do design system (`src/styles/`)
- React Router (rotas, com páginas carregadas sob demanda)
- TanStack React Query (cache e estado das requisições), Axios (cliente HTTP) e zod (contratos da API, validados em toda resposta)
- react-hook-form + zod (formulários) e zustand (estado de cliente, como a sessão)
- Motion (animações)
- d3-geo + topojson-client + world-atlas (mapa de países visitados, só no perfil)
- Vitest + Testing Library + MSW (testes)
- oxlint (lint) + Prettier (formatação), rodando no pre-commit via Husky + lint-staged

Os padrões de código, arquitetura, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md). As regras de negócio estão em [`docs/REGRAS_DE_NEGOCIO.md`](docs/REGRAS_DE_NEGOCIO.md), o resumo de cada tela em [`docs/TELAS.md`](docs/TELAS.md), a arquitetura em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) e o deploy na AWS emulada em [`docs/DEPLOY-AWS.md`](docs/DEPLOY-AWS.md). Tudo isso também está em PDF em [`docs/pdf/`](docs/pdf/), num arquivo só ([`ViajaJunto-Documentacao.pdf`](docs/pdf/ViajaJunto-Documentacao.pdf)) ou separado por assunto.

## Pré-requisitos

- **Node.js 22.23.2** (obrigatório, mesma versão do back). Com o 22.13 o Vitest 5 não consegue iniciar os testes, e antes do 22.13 o Vite 8 não roda.
- npm

A versão exigida está definida em `.nvmrc`. Se você usa [nvm](https://github.com/nvm-sh/nvm), rode `nvm use` dentro desta pasta.

## Como executar

```bash
nvm use
cp .env.example .env
npm install
npm run dev
```

A aplicação sobe por padrão em `http://localhost:5173`.

> Para consumir a API, o viaja-junto.server precisa estar rodando (por padrão em `http://localhost:3000`), com `AUTH_REDIRECT_URL=http://localhost:5173/auth/callback` e o front no `CORS_ORIGINS`. O passo a passo está em [`docs/DEPLOY-AWS.md`](docs/DEPLOY-AWS.md#como-o-back-é-configurado).

### Variáveis de ambiente

| Variável                   | Para quê                                                                                                                   | Padrão fora da produção     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `VITE_API_URL`             | URL da API, com o prefixo /api                                                                                             | `http://localhost:3000/api` |
| `VITE_GOOGLE_AUTH_ENABLED` | Mostra o "Continuar com Google" (`true`/`false`), o único login do back. Só ligue se o back tiver as credenciais do Google | `false`                     |

Elas são validadas na carga do app (`src/constants/env.ts`). No build de produção, variável faltando ou inválida quebra o app na hora, com a causa no console.

## Scripts

```bash
npm run dev           # inicia o servidor de desenvolvimento
npm run build         # compila o projeto para produção
npm run typecheck     # checa os tipos (tsc)
npm run lint          # roda o oxlint (avisos também falham)
npm run lint:fix      # corrige o que o oxlint consegue
npm run format        # formata o código com Prettier
npm run format:check  # confere a formatação (usado no CI)
npm run test          # roda os testes
npm run test:coverage # testes com cobertura (usado no CI)
```

## Fluxo de branches

```
feat/minha-tarefa ──(PR, squash)──▶ staging ──(PR, merge commit)──▶ main
```

- **`staging`** (branch default): integração. Recebe PRs das branches de tarefa com **squash**.
- **`main`**: versão estável. Só recebe PR vindo da `staging`, com **merge commit**.
- As duas branches são protegidas: nada de push direto, todo PR precisa de **1 aprovação** e dos checks verdes:
  - lint e formatação, typecheck, build, auditoria de dependências (`npm audit`) e quality gate do SonarCloud
  - título do PR em Conventional Commits (ex.: `feat: Tela de viagens`), que vira a mensagem do commit no squash
  - na `main`, PR vindo da `staging`

Detalhes de nomes de branch, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md#git).

## Deploy (Vercel)

O front-end está pronto para ser publicado na Vercel (build padrão do Vite), mas nenhum deploy ou configuração de conta foi feito até o momento. Ao configurar:

1. Defina `VITE_API_URL` nas variáveis de ambiente do projeto na Vercel.
2. Adicione o domínio do front ao `CORS_ORIGINS` do back-end.

O `vercel.json` já faz toda rota cair no `index.html` (sem 404 ao recarregar uma página), guarda os arquivos de `assets/` em cache e envia headers de segurança.

## Deploy na AWS emulada (CloudFront + S3 no MiniStack)

O front também sobe como na AWS: os arquivos do build num bucket **S3** privado e o **CloudFront** na frente, descritos em CloudFormation ([`infra/cloudformation/frontend.yaml`](infra/cloudformation/frontend.yaml)). Tudo roda no [MiniStack](https://ministack.org) do back, sem conta AWS e sem custo.

```bash
# 1. Na pasta do back: sobe o MiniStack (uma vez; o Docker precisa estar aberto)
npm run aws:up

# 2. Aqui no front:
npm run aws:deploy    # build, stack (S3 + CloudFront), envio dos arquivos e invalidação do cache
npm run aws:status    # bucket, distribuição e endereço
npm run aws:destroy   # apaga a stack e os arquivos
```

O deploy imprime o endereço do site, no formato `http://<id>.cloudfront.localhost:4566`. O Chrome resolve `*.localhost` sozinho, então não é preciso mexer no sistema.

**Antes de usar:**

- **CORS:** coloque o endereço impresso no `CORS_ORIGINS` do `.env` do back (separado por vírgula) e reinicie a API. O endereço só muda se a stack for apagada e criada de novo.
- **API:** por padrão, o build aponta para `http://localhost:3000/api` (o viaja-junto.server local). Para outro endereço, rode `API_URL=<endereço>/api npm run aws:deploy`.
- **Reinício do Docker:** o MiniStack perde tudo. Rode `npm run aws:up` no back e `npm run aws:deploy` aqui de novo.

**O que a stack configura:**

- volta para o `index.html` nas rotas do React Router (F5 em `/viagens/123` funciona);
- `assets/` em cache por 1 ano e `index.html` sem cache;
- os mesmos cabeçalhos de segurança do `vercel.json`.

**AWS de verdade:** o mesmo template serve, com `TARGET=aws npm run aws:deploy` e as credenciais do AWS CLI. Nesse caso o bucket é lido só pelo CloudFront (OAC) e o site é servido só por HTTPS.

## Observações

O login é só com Google: não há senha nem cadastro, e a conta é criada no primeiro acesso. Sem credenciais do Google, gere um token de desenvolvimento no back (`npm run -s auth:dev-token` no viaja-junto.server) e abra `http://localhost:5173/auth/callback#access_token=<token>&token_type=Bearer&expires_in=3600`. Favoritos, sugerir lugar e moderação, exportar a agenda (`.ics`), categoria de despesa e o dia da visita na avaliação não existem no back dos colegas e saíram das telas. O CI roda em todo PR para `staging` e `main` (veja [Fluxo de branches](#fluxo-de-branches)).
