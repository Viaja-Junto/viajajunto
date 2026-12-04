# Arquitetura do front do ViajaJunto

Um resumo de como o front está montado: as bibliotecas, as pastas, os padrões e o que roda no lint, no commit e no CI. O detalhe completo de cada regra está no `CLAUDE.md`, na raiz do repositório.

## Visão geral

- É um app de página única (SPA) em React, que conversa com a API do back dos colegas, o [viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server). O contrato está no README dele e no Swagger (`http://localhost:3000/docs`).
- O login é só com Google: a conta é criada no primeiro acesso, e o back devolve o token para `/auth/callback`.
- Toda tela é desenhada primeiro para o celular (375px) e depois ajustada para tablet e computador.
- O visual segue o design system do grupo (`viajajunto-design`): cores, fontes, espaçamentos e componentes.
- O deploy pode ser na Vercel (`vercel.json`) ou como na AWS, com CloudFront + S3 no MiniStack (`npm run aws:deploy`).

## Bibliotecas

| Para quê                                 | Biblioteca                                                      |
| ---------------------------------------- | --------------------------------------------------------------- |
| Interface                                | React 19, com o React Compiler (otimiza os componentes sozinho) |
| Build e servidor de dev                  | Vite 8                                                          |
| Linguagem                                | TypeScript no modo estrito                                      |
| Estilo                                   | Tailwind CSS v4, com o tema do design system                    |
| Rotas                                    | React Router                                                    |
| Dados da API (cache, carregamento, erro) | TanStack React Query                                            |
| Chamadas HTTP                            | Axios, só dentro de `services/api.ts`                           |
| Validação e contratos da API             | zod                                                             |
| Formulários                              | react-hook-form + zod                                           |
| Estado só do navegador (sessão, toasts)  | zustand                                                         |
| Animações                                | Motion                                                          |
| Ícones                                   | lucide-react                                                    |
| Mapa de países do perfil                 | d3-geo, topojson-client e world-atlas                           |
| Testes                                   | Vitest, Testing Library e MSW (simula a API)                    |
| Qualidade                                | oxlint, Prettier, Husky e lint-staged                           |

## Pastas

```
src/
  pages/<Tela>/         uma pasta por tela (index.tsx), com os componentes e hooks só dela
  components/<Nome>/    componentes usados por mais de uma tela
  services/<domínio>/   tudo de um assunto da API (viagens, despesas, avaliações…)
    schemas.ts          formato das respostas e dos envios (zod)
    types.ts            tipos gerados a partir dos schemas
    index.ts            as chamadas à API (getTrips, createTrip…)
    queries.ts          os hooks do React Query (useTrips, useCreateTrip…)
  services/api.ts       o cliente HTTP: token, tempo limite, erros e validação
  stores/               estado do navegador (sessão, toasts)
  hooks/                hooks usados em vários lugares
  utils/                funções puras (datas, dinheiro, distância…)
  constants/            rotas, variáveis de ambiente, limites
  animations/           os movimentos padrão do app
  styles/               cópias dos tokens do design system
  test/                 configuração dos testes e dados de exemplo
docs/                   regras de negócio, telas e esta arquitetura
```

**Regras de pasta:**

- Todo componente e toda tela têm a própria pasta com um `index.tsx`.
- O componente nasce na pasta da tela. Quando uma segunda tela precisa dele, ele sobe para `components/`.

## Padrões de código

- **Imports sempre com `@/`** (`@/components/Button`), nunca com `../`.
- **Funções com `function`**, nunca `const x = () =>`. Arrow só em callback curto.
- **O componente só monta a tela.** Estado e efeitos vão para um hook (`useAlgo.ts`), contas vão para `utils/` e acesso a dados fica em `services/`.
- **Nada de `any` nem de `!`** no TypeScript. Objetos com `interface`.
- **Código em inglês, texto da tela em português.**
- **Estilo só com Tailwind e o tema do design system.** Nada de cor em hex, `px` ou raio solto no código.
- **Constantes com nome** para todo número ou texto que carrega regra (limites, tempos, mensagens).

## Dados e API

- **Toda resposta da API é validada** pelo schema zod. Se o back mudar o formato, o app mostra um erro claro em vez de quebrar a tela.
- **Os serviços traduzem o back para as telas.** O schema valida o formato do viaja-junto.server e, com o `transform` do zod, entrega o formato que as telas usam. Assim as telas não dependem dos nomes do back:
  - `/activity-catalog` vira "ponto turístico" (`type` → `category`, `location` → `address`) e `/destination-catalog` vira "destino";
  - `destinationCatalogId` → `destinationId` e `activityCatalogId` → `touristSpotId`;
  - despesas e acerto de contas vêm em centavos, com a divisão em `split`; o resumo vem de `/trips/:id/expenses/summary`;
  - avaliações de atividade usam `activityId`.
- **O que o back não tem saiu das telas:** favoritos, sugerir lugar e moderação, exportar a agenda (`.ics`), cadastro e login por senha, categoria de despesa e o dia da visita na avaliação.
- **Os erros têm um tipo:** a API respondeu com erro, passou do tempo (15 s), não chegou ao servidor, ou veio fora do formato. As mensagens da API vêm em inglês e nunca aparecem na tela: o front traduz cada caso.
- **React Query cuida do cache.** Uma leitura é repetida uma vez só se a falha for de rede ou do servidor, e uma ação nunca se repete sozinha. Depois de uma ação, as listas afetadas recarregam.
- **Valores calculados vêm do back** (nota média, saldos, orçamento). A única conta feita no front é a distância em linha reta entre as paradas.

## Telas e experiência

- **Toda tela trata os quatro estados:** carregando, com dados, vazia e com erro.
  - **Carregando:** um esqueleto no formato final do conteúdo, para nada pular quando os dados chegam.
  - **Vazia e erro:** uma frase útil, e no erro um botão "Tentar de novo".
- **Botões que chamam a API** mostram um indicador de carregamento e não aceitam clique duplo.
- **Ações confirmam com um toast** ("Despesa adicionada"). Falhas fora de formulário também avisam por toast.
- **As animações são curtas e discretas:** entrada de listas, troca de abas, abertura de diálogo e a linha da jornada da viagem. Quem pediu menos movimento no sistema não vê animação.
- **Acessibilidade:** tudo funciona pelo teclado, os campos têm rótulo, os botões só com ícone têm nome, e a área de toque é de no mínimo 44px.
- **Formulários:** um erro aparece quando a pessoa sai do campo, não enquanto ela digita.

## Lint e formatação

- **oxlint** com 46 regras (plugins de React, TypeScript, imports e acessibilidade). Alguns exemplos:
  - imports com `@/` e sem ciclos;
  - sem `any`, sem `!` e sem variável não usada;
  - tudo com `function`;
  - no máximo 3 parâmetros por função, 3 níveis de aninhamento e 300 linhas por arquivo;
  - regras dos hooks do React, `key` nas listas e acessibilidade (`jsx-a11y`).
  - Aviso conta como erro.
- **Prettier:**
  - aspas simples, e duplas no JSX;
  - linha de até 100 caracteres;
  - vírgula no fim de listas e objetos;
  - ordem das classes do Tailwind organizada sozinha.

## Antes do commit

O Husky roda o lint-staged em cada commit:

- **Arquivos `.ts` e `.tsx`:** oxlint e Prettier.
- **Arquivos `.css`, `.json` e `.md`:** Prettier.

Se o lint falhar, o commit não sai. Nunca use `--no-verify`.

## Git e PRs

- **Branches:**
  - `staging`: integração; toda branch sai dela e volta para ela.
  - `main`: versão estável; só recebe PR vindo da `staging`.
  - As duas são protegidas: exigem PR, uma aprovação e o CI verde.
- **Nome da branch:** `tipo/descricao`, por exemplo `feat/tela-viagens`.
- **Commits:** Conventional Commits em português (`feat: adiciona listagem de viagens`).
- **PR:** título no mesmo padrão (`feat: Tela de viagens`), porque ele vira a mensagem do squash. O corpo segue o modelo `.github/pull_request_template.md`.

## CI (GitHub Actions)

Em todo PR para `staging` ou `main`, rodam:

| Check             | O que verifica                                                           |
| ----------------- | ------------------------------------------------------------------------ |
| Lint e formatação | oxlint e Prettier                                                        |
| Typecheck         | TypeScript sem erro                                                      |
| Build             | O app compila para produção                                              |
| Segurança         | `npm audit` sem vulnerabilidade alta ou crítica                          |
| SonarQube         | Testes com cobertura e o quality gate do SonarCloud (80% no código novo) |
| Título do PR      | Segue o Conventional Commits                                             |
| Origem do PR      | A `main` só aceita PR vindo da `staging`                                 |

## Testes

- **Vitest + Testing Library + MSW.** A API é simulada com dados no formato real do viaja-junto.server (`src/test/fixtures.ts` e `src/test/server.ts`), que passam pelos mesmos schemas do app: se o dado de teste sai do contrato, o teste quebra.
- **Os testes buscam pelo que a pessoa vê** (botão "Salvar", campo "E-mail"), não por classe CSS.
- **Hoje:** são 87 arquivos de teste, cerca de 380 testes, com 98% de cobertura.
- **Toda tela testa** carregando, sucesso, vazio e erro.

## Ambiente e deploy

- **Variáveis:** as `VITE_*` são validadas na carga do app. Em produção, se uma faltar, o app avisa a causa e não sobe. A lista está no `.env.example`.
- **Vercel:** toda rota cai no `index.html`, os arquivos do build ficam em cache por um ano e as respostas levam cabeçalhos de segurança.
- **AWS (MiniStack):** o mesmo, com CloudFront na frente de um bucket S3 privado, descrito em CloudFormation (`infra/cloudformation/frontend.yaml`). `npm run aws:deploy` faz o build, cria a stack, envia os arquivos e limpa o cache. Passo a passo no README.
- **Carregamento:** cada tela é um arquivo separado, carregado só quando alguém abre a tela. A Home é a exceção, por ser a porta de entrada.

## Comandos

```bash
npm run dev            # servidor de desenvolvimento
npm run test           # testes
npm run test:coverage  # testes com cobertura (o mesmo do CI)
npm run lint           # oxlint
npm run format         # Prettier
npm run typecheck      # TypeScript
npm run build          # build de produção
```

**No Claude Code:** `/commit` e `/pr` seguem esses padrões sozinhos.
