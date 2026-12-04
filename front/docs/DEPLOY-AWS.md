# Deploy na AWS emulada (MiniStack)

Como o ViajaJunto roda "como se fosse na AWS": como o back dos colegas (viaja-junto.server) é configurado, o que foi alterado no front, como as peças conversam e como subir tudo de novo. Nada disso usa conta AWS nem gera custo: tudo roda no computador, dentro do **MiniStack**, um emulador da AWS em Docker.

## Resumo em uma frase

O front é publicado num **bucket S3** com o **CloudFront** na frente, os dois descritos em **CloudFormation**, dentro do MiniStack. A API é o **viaja-junto.server**, que roda localmente com o `.env` dele, com o banco em Docker.

## Como as peças conversam

```
Navegador (Chrome)
   │  http://dvdq6anwhflrbf.cloudfront.localhost:4566
   ▼
CloudFront (MiniStack :4566) ── cache, cabeçalhos de segurança, volta para o index.html
   │  origem: o próprio MiniStack, caminho /viajajunto-front-000000000000
   ▼
S3: viajajunto-front-000000000000 ── index.html e assets/ do build

O app, já no navegador, chama a API (viaja-junto.server, Node local):
   └─► http://localhost:3000/api ──► PostgreSQL (Docker :5432)

Login com Google:
   navegador ──► http://localhost:3000/api/auth/google ──► Google
             ◄── AUTH_REDIRECT_URL#access_token=…  (/auth/callback do front)
```

- **O CloudFront** é a porta de entrada do site. Ele busca os arquivos no S3 e entrega ao navegador.
- **O S3 do front** guarda só arquivos estáticos (o resultado do `npm run build`). Não existe servidor do front rodando.
- **A API e o banco** não mudaram de lugar: o viaja-junto.server roda no Node local (`npm run start:dev`) e o Postgres em Docker (`npm run db:up`).
- **As fotos** dos destinos e das atividades vêm do `photoUrl` de cada lugar do catálogo. O front não envia fotos: o catálogo é cadastrado por um admin direto na API.

## Como o back é configurado

O front consome o back dos colegas, o [viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server). **Nenhuma linha de código do back foi alterada, e nada foi commitado nele.** Ele roda com o `.env` dele (fora do git), criado a partir do `.env.example`:

| Variável                                    | Para quê                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| `DATABASE_URL`                              | O Postgres do `npm run db:up` (porta 5432)                                      |
| `JWT_SECRET`                                | Assina os tokens de login (pelo menos 32 caracteres: `openssl rand -base64 48`) |
| `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | As credenciais OAuth do Google Cloud, para o login (que é só com Google)        |
| `AUTH_REDIRECT_URL`                         | Para onde o back devolve o token depois do Google: o `/auth/callback` do front  |
| `CORS_ORIGINS`                              | Os endereços que podem chamar a API: o front local e o site do CloudFront       |

O `.env` do back fica assim (os valores de exemplo, sem os segredos):

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/viajajunto?schema=public"
JWT_SECRET=<openssl rand -base64 48>
GOOGLE_CLIENT_ID=<id>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<segredo>
AUTH_REDIRECT_URL=http://localhost:5173/auth/callback
CORS_ORIGINS=http://localhost:5173,http://dvdq6anwhflrbf.cloudfront.localhost:4566
```

- **Google:** no Google Cloud, o _Authorized redirect URI_ é `http://localhost:3000/api/auth/google/callback` (o `GOOGLE_CALLBACK_URL` padrão do back). Sem credenciais de verdade, a API sobe, mas o login não funciona.
- **Volta do login:** o `AUTH_REDIRECT_URL` aponta para o front local (`npm run dev`). Para entrar pelo site do CloudFront, troque pelo endereço dele (`http://<id>.cloudfront.localhost:4566/auth/callback`) e reinicie a API.
- **No front:** o `.env` precisa de `VITE_GOOGLE_AUTH_ENABLED=true` para o "Continuar com Google" aparecer (o build do `aws:deploy` lê o mesmo `.env`).
- **MiniStack:** o back já traz o MiniStack no Docker Compose (`npm run aws:up`, porta 4566). O front usa o mesmo emulador para publicar o site.

## O que foi alterado no front

Tudo no PR #38 (`feat/deploy-ministack`):

| Arquivo                              | O que faz                                                                  |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `infra/cloudformation/frontend.yaml` | A infraestrutura do front: bucket S3, CloudFront e cabeçalhos de segurança |
| `infra/deploy.sh`                    | Build, stack, envio dos arquivos e limpeza do cache                        |
| `infra/status.sh`                    | Mostra o bucket, a distribuição e o endereço                               |
| `infra/destroy.sh`                   | Esvazia o bucket e apaga a stack                                           |
| `infra/lib.sh`                       | Configuração comum dos scripts (alvo, credenciais, endereço)               |
| `package.json`                       | Os comandos `aws:deploy`, `aws:status` e `aws:destroy`                     |
| `README.md` e `docs/ARQUITETURA.md`  | O passo a passo e a menção ao deploy                                       |

**O que o template `frontend.yaml` cria:**

- **Bucket S3 privado** (`viajajunto-front-000000000000`). Ninguém lê direto dele; o navegador só fala com o CloudFront.
- **Distribuição do CloudFront**, com:
  - **volta para o `index.html`:** as rotas do app (`/viagens/123`) não existem como arquivo no bucket. O CloudFront troca o erro 403/404 pelo `index.html` com status 200, e o React Router mostra a tela certa. Sem isso, um F5 numa tela interna daria erro;
  - **cabeçalhos de segurança** (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), os mesmos do `vercel.json`;
  - **cache respeitando cada arquivo:** o script grava `assets/` com cache de 1 ano (o nome muda a cada build) e o `index.html` sem cache (a versão nova chega na hora).
- **Um parâmetro `Target`:**
  - `ministack`: o padrão.
  - `aws`: usa o mesmo template na AWS de verdade, com o bucket lido só pelo CloudFront (OAC) e o site só em HTTPS.

**O que o `npm run aws:deploy` faz, em ordem:**

1. **Confere** se o AWS CLI está instalado e se o MiniStack está no ar.
2. **Build:** `npm run build` com `VITE_API_URL` apontando para a API (padrão `http://localhost:3000/api`).
3. **Stack:** cria ou atualiza a stack `viajajunto-front` com o template.
4. **Envio:** manda o `dist/` para o bucket, com o cache certo de cada arquivo.
5. **Cache:** invalida o cache do CloudFront, para ninguém ver a versão antiga.
6. **Fim:** imprime o endereço do site e a linha de `CORS_ORIGINS` que o back precisa.

**Duas adaptações por ser emulado:**

- **Origem do CloudFront:** na AWS, a origem é o endereço do bucket (`<bucket>.s3.amazonaws.com`). Esse endereço não existe no emulador, então no MiniStack a origem é o próprio MiniStack, no caminho `/<bucket>`.
- **Endereço do site:** na AWS seria `https://<id>.cloudfront.net`. No MiniStack, a distribuição responde em `http://<id>.cloudfront.localhost:4566`, e o Chrome resolve qualquer `*.localhost` para o próprio computador, sem mexer no sistema.

## Como subir tudo do zero

Na ordem, com o Docker aberto:

```bash
# Back (pasta viaja-junto.server, com o .env acima)
npm ci                             # dependências
npm run db:up                      # Postgres em Docker
npx prisma migrate deploy          # cria as tabelas
npm run db:seed:demo               # opcional: catálogos e uma viagem de exemplo
npm run aws:up                     # MiniStack na porta 4566
npm run start:dev                  # API em http://localhost:3000/api (Swagger em /docs)

# Front (pasta ViajaJunto-Front)
npm run aws:deploy                 # publica no CloudFront e imprime o endereço
```

Se o endereço impresso for diferente do que está no `CORS_ORIGINS` do back, atualize o `.env` do back e reinicie a API.

Para desenvolver, o `npm run dev` continua funcionando como antes, em `http://localhost:5173`.

## Cuidados

- **Reinício do Docker:** o MiniStack perde tudo (stacks e buckets). Depois de reiniciar o Docker ou o computador, rode de novo o `aws:up` (no back) e o `aws:deploy` (no front).
- **Endereço do site:** só muda se a stack for apagada (`npm run aws:destroy`) e criada de novo. Atualizar com `aws:deploy` mantém o mesmo endereço.
- **Outra API:** para apontar o front para outro endereço da API, use `API_URL=<endereço>/api npm run aws:deploy` e libere o site no `CORS_ORIGINS` do back.

## Como explicar na apresentação

1. **"O front é estático."** O build gera HTML, CSS e JavaScript. Não precisa de servidor, só de um lugar para guardar os arquivos (S3) e de uma porta de entrada rápida (CloudFront).
2. **"Infra como código."** Tudo está no `frontend.yaml`, em CloudFormation, como a infra do back. Rodar de novo não duplica nada: atualiza.
3. **"Um comando publica."** `npm run aws:deploy` faz build, infra, envio e limpeza de cache.
4. **"Funciona como site de verdade."** Dá F5 em qualquer tela (a volta para o `index.html`), tem os cabeçalhos de segurança e o cache certo.
5. **"Back e front separados, conversando por CORS."** O site do CloudFront chama a API, e o back só aceita endereços liberados no `CORS_ORIGINS`.
6. **"Pronto para a AWS real."** O mesmo template, com `TARGET=aws`, sobe na AWS com bucket privado e HTTPS.

**Para mostrar ao vivo:**

- `npm run aws:status`: o bucket, a distribuição e o endereço.
- O site aberto pelo endereço do CloudFront.
- Um F5 numa viagem: a tela continua lá.
- O Swagger do back em `http://localhost:3000/docs`: o contrato que o front consome.
