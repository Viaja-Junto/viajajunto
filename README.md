# ViajaJunto

App para planejar viagens em grupo: roteiro com paradas e atividades, orçamento, divisão de despesas com acerto de contas, convites, avaliações e notificações.

Este repositório junta as duas partes do projeto:

| Pasta      | O que é                                                                                                              | Origem                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `front/`   | O front, feito pelo nosso grupo (React, Vite e TypeScript)                                                           | [Viaja-Junto/ViajaJunto-Front](https://github.com/Viaja-Junto/ViajaJunto-Front)   |
| `back/`    | A API que o front consome, feita por outro grupo (NestJS, Prisma e PostgreSQL). **Sem nenhuma alteração no código.** | [ViajaJunto/viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server) |
| `seed/`    | Os dados de demonstração (viagens, pessoas, avaliações e catálogo) e as 413 fotos do catálogo, enviadas ao bucket S3 | este repositório                                                                  |
| `scripts/` | Os comandos que sobem tudo                                                                                           | este repositório                                                                  |

O `front/` e o `back/` entraram com o histórico de commits de cada repositório.

## Pré-requisitos

- **Docker** (Docker Desktop no Mac e no Windows), aberto.
- **Node.js 22** e npm.
- **AWS CLI v2**, só para o modo MiniStack (`brew install awscli` no Mac). Nenhuma conta da AWS é usada.
- **No Windows:** os comandos são scripts em bash. Rode tudo pelo **WSL** (Ubuntu), com o Docker Desktop integrado ao WSL e o Node e o AWS CLI instalados dentro dele. No Mac e no Linux, roda direto no terminal.

Portas usadas: **5173** (front), **3000** (API) e **4566** (MiniStack). Elas precisam estar livres.

## Rodar

Há dois modos. Os dois sobem com os dados de demonstração e as fotos, e nenhum precisa de conta na AWS nem de credenciais do Google.

### Modo local (o mais rápido)

```bash
npm run local
```

Sobe em Docker o PostgreSQL, o MiniStack (só o S3, para as fotos), as migrações, o seed e a API. Depois instala as dependências do front e abre o servidor de desenvolvimento em **http://localhost:5173**.

A primeira vez leva alguns minutos (build da imagem da API e `npm ci` do front). As próximas são rápidas.

```bash
npm run local:down    # para o back (o front para com Ctrl+C); os dados ficam
npm run local:reset   # para e apaga os dados; na próxima subida o seed carrega de novo
```

### Modo MiniStack (como se fosse na AWS)

```bash
npm run ministack
```

Sobe tudo no **MiniStack**, um emulador da AWS em Docker:

| Parte | Serviços                | O que faz                                                                                            |
| ----- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| Front | **S3** + **CloudFront** | O build do front fica num bucket, e o CloudFront entrega o site, com cache e cabeçalhos de segurança |
| Back  | **RDS** (PostgreSQL)    | O banco da API                                                                                       |
|       | **ECR** + **ECS**       | A imagem Docker da API fica no ECR, e o ECS roda a API a partir dela, na porta 3000                  |
|       | **Secrets Manager**     | Os segredos da API (banco, Google e JWT), injetados pelo ECS                                         |
|       | **S3**                  | O bucket público das fotos do catálogo                                                               |
| Tudo  | **CloudFormation**      | A infraestrutura descrita como código (`front/infra/cloudformation/` e `back/infra/cloudformation/`) |

No fim, o comando imprime o endereço do site, no formato `http://<id>.cloudfront.localhost:4566`. Abra no **Chrome**, que resolve qualquer `*.localhost` para o próprio computador.

```bash
npm run ministack:down   # apaga as stacks e desliga o MiniStack
```

O MiniStack guarda tudo na memória: **se o Docker reiniciar, o ambiente some**. Rode `npm run ministack` de novo, que ele recria tudo, inclusive os dados e as fotos.

Os dois modos usam os mesmos nomes de containers. Use um de cada vez: rode `npm run local:down` antes do modo MiniStack, e `npm run ministack:down` antes do local.

## Entrar no app

O back só tem login com Google. Para não depender disso, os dois modos preparam a **conta de demonstração**, a dona das viagens do seed:

1. Abra o site (http://localhost:5173 no modo local, ou o endereço do CloudFront no modo MiniStack).
2. Clique em **Entrar**, no canto de cima.
3. Clique em **Entrar na conta de demonstração**.

Não precisa de senha, de Google nem de copiar link. Sair da conta de demonstração não a bloqueia: dá para entrar de novo pelo mesmo botão.

Os comandos também imprimem um link que entra direto. Para gerar outro:

```bash
npm run login                                                    # modo local
FRONT_URL=http://<id>.cloudfront.localhost:4566 npm run login    # modo MiniStack
```

### Login com Google (opcional)

1. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo "Aplicativo da Web", com o URI de redirecionamento `http://localhost:3000/api/auth/google/callback`.
2. Na tela de consentimento OAuth, em modo de teste, adicione o seu e-mail como usuário de teste.
3. Crie o arquivo `back/.env` com:
   ```
   GOOGLE_CLIENT_ID=<seu client id>
   GOOGLE_CLIENT_SECRET=<seu client secret>
   ```
4. Rode o modo de novo. O botão "Continuar com Google" passa a aparecer.

Uma conta nova do Google começa vazia. Para ela participar de uma viagem do seed: entre na conta de demonstração, copie o código de convite de uma viagem (aba Pessoas), saia, entre com o Google e use **Entrar com código** em Viagens.

## Dados de demonstração

- **Catálogo:** 64 destinos e 930 atividades (passeios, comida e hospedagem), todos com foto. Os restaurantes e as hospedagens são fictícios e usam fotos ilustrativas do mesmo tipo de lugar.
- **Viagens da conta de demonstração:** concluídas (Lisboa e Porto, Carnaval no Rio), confirmada (Eurotrip 2027) e em planejamento (Férias no Sul, Role na Europa, Japão na primavera). Elas têm paradas, atividades, orçamento, despesas divididas, pessoas com papéis diferentes e notificações.
- **Outras pessoas:** Ana Souza, Bruno Lima, Carla Mendes, Diego Rocha, Gabriela Torres e Rafael Costa, todas fictícias, com e-mails `@viajajunto.dev`.
- **Avaliações** de destinos e de atividades, que formam as notas médias do catálogo.

O seed só carrega num banco vazio. Para começar do zero no modo local, use `npm run local:reset`.

As fotos vêm do Wikimedia Commons, e cada uma tem autor e licença listados em [`seed/CREDITOS.md`](seed/CREDITOS.md). Elas ficam no repositório e são enviadas ao bucket S3 a cada subida, então o app não depende de nenhum site externo para as imagens.

## Mais detalhes

- **Front:** arquitetura, padrões e testes em [`front/README.md`](front/README.md) e [`front/docs/`](front/docs/).
- **Back:** contrato da API no [`back/README.md`](back/README.md) e no Swagger, em http://localhost:3000/docs com a API no ar.
- **Scripts:** [`scripts/local.sh`](scripts/local.sh), [`scripts/ministack.sh`](scripts/ministack.sh) e [`scripts/ministack-back.sh`](scripts/ministack-back.sh). O último usa o deploy dos colegas (`back/infra/deploy.sh`) e explica no topo as quatro adaptações feitas para o MiniStack.

## Problemas comuns

| Sintoma                                     | O que fazer                                                                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `port is already allocated`                 | Alguma das portas 3000, 4566 ou 5173 está em uso. Pare o outro programa ou o outro modo (`local:down` ou `ministack:down`). |
| O app abre, mas sem dados                   | Entre na conta de demonstração: **Entrar** → **Entrar na conta de demonstração**.                                           |
| As fotos somem depois de reiniciar o Docker | O MiniStack perdeu o bucket. Rode o modo de novo.                                                                           |
| O site `*.cloudfront.localhost` não abre    | Use o Chrome (outros navegadores podem não resolver `*.localhost`).                                                         |
