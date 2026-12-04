# CLAUDE.md — ViajaJunto-Front

Padrões do front do ViajaJunto. Valem para qualquer pessoa ou agente que escreva código aqui.

## Fontes da verdade

| O quê                                                | Onde                                                 |
| ---------------------------------------------------- | ---------------------------------------------------- |
| Padrões de código e arquitetura                      | este arquivo                                         |
| Visual (cores, tipografia, espaçamento, componentes) | `../viajajunto-design/DESIGN.md`                     |
| Contrato da API (rotas, erros, permissões)           | `../viaja-junto.server`: README e Swagger em `/docs` |
| Regras de negócio vistas pelo front                  | `docs/REGRAS_DE_NEGOCIO.md`                          |

O back é o dos colegas, o [viaja-junto.server](https://github.com/ViajaJunto/viaja-junto.server), clonado ao lado deste repositório (`../viaja-junto.server`). Os DTOs dele ficam em `src/modules/*/application/dto` e o Swagger em `http://localhost:3000/docs`. O `../ViajaJunto-Back` (back do nosso grupo) não é usado por este front.

O `AGENTS.md` do design system foi escrito para CSS puro. **Neste repo usamos Tailwind e `index.tsx` por pasta.** As regras visuais do `DESIGN.md` continuam valendo.

## Regra permanente: regras de negócio

Em todo pedido, e obrigatoriamente no `/commit` e no `/pr`, verifique se a mudança cria ou altera uma regra de negócio: permissão por papel, validação, cálculo, estado, fluxo ou texto com regra. Se a regra não estiver em `docs/REGRAS_DE_NEGOCIO.md`, sugira registrá-la (ou diga por que não vale) e só edite o doc com aprovação.

## Stack

React 19 com o React Compiler, Vite 8 e TypeScript (strict). Tailwind v4 com o tema do DS, React Router, React Query (`@tanstack/react-query`), Axios (cliente HTTP, só dentro de `services/api.ts`), zod (contratos e validação), react-hook-form (formulários), zustand (estado de cliente), Motion (`motion`) para animações, `d3-geo` + `topojson-client` + `world-atlas` (só o mapa de países do perfil), oxlint, Prettier, Husky e lint-staged.

## Estrutura

```
src/
  animations/            presets.ts (movimento do DS) e MotionProvider
  assets/
  components/<Nome>/     componentes gerais do app
    index.tsx
    hooks/ components/   (opcional, locais ao componente)
  constants/             env.ts (variáveis validadas), http.ts, routes.ts…
  hooks/                 hooks globais (useZodForm…)
  pages/<Tela>/
    index.tsx
    components/          componentes usados só nesta tela
    hooks/
  services/
    api.ts               cliente da API (Axios): token, timeout, erros e validação
    queryClient.ts
    <dominio>/
      schemas.ts         schemas zod: respostas, corpos e queries da API
      types.ts           tipos derivados dos schemas (z.infer), nada escrito à mão
      index.ts           funções de request (getTrips, createTrip…)
      queries.ts         hooks do React Query (useTrips, useCreateTrip…)
  stores/                stores do zustand (use<Nome>Store.ts), só estado de cliente
  styles/                tokens.css e theme.css (cópias do DS)
  types/                 tipos globais do app e env.d.ts (não são contratos da API)
  utils/                 funções puras (cn, formatadores…)
docs/REGRAS_DE_NEGOCIO.md
```

- Um componente usado por mais de uma tela vai para `src/components`. Um componente específico de uma tela vai para `src/pages/<Tela>/components`. Se depois passar a ser usado por outra tela, mova para `src/components`.
- Todo componente e toda página têm a própria pasta com `index.tsx`. Hooks, subcomponentes e utils locais ficam dentro dela.
- Sem barrels: não crie `index.ts` que só reexporta outros arquivos.

## Código

- **Imports**: sempre com o alias `@/` (`@/components/Button`), nunca `./` ou `../`. Ficam todos no topo do arquivo, sem dois imports do mesmo módulo.
- **Funções com `function`, sempre**: componentes, páginas, hooks, services e utils são declarados com `function` (`function Home() { return (...); }`, `function useTrips() {}`, `function formatRating() {}`), nunca `const nome = () => ...`. Nada de class component. O lint barra tudo isso (`func-style`, `react/function-component-definition` e `react/prefer-function-component`). Arrow só em callback inline (`onClick={() => ...}`, `.map((item) => ...)`) e em propriedade de objeto.
- **Lógica complexa fora do JSX**: estado e efeitos vão para um hook (`useAlgo.ts`), cálculos e transformações vão para `utils/`, e acesso a dados fica em `services/`. O componente só compõe a tela.
- **Dados**: toda requisição passa pelo React Query, com funções e hooks em `services/<dominio>/`. Componente nunca chama `fetch` nem `axios` direto: só as funções de `services/`, que usam o `api`. Dado do servidor não é copiado para `useState`.
- **Memorização**: o React Compiler (`vite.config.ts`) memoriza componentes, valores e funções sozinho. Não escreva `useMemo`, `useCallback` nem `memo` à mão; se o compilador avisar que pulou um componente, corrija o código que quebra as regras do React em vez de memorizar.
- **Tipos**: sem `any` (use `unknown` e refine), sem `!` (non-null assertion). Arrays como `T[]`, não `Array<T>`. Objetos com `interface`; `type` para união, alias e `z.infer`. Contratos do back saem dos schemas (veja "API e contratos").
- **Estilo**: só Tailwind, com as classes do tema do DS (`bg-surface`, `text-on-surface`, `rounded-md`, `p-lg`…). Nada de hex, `px` ou raio literal. Para classes condicionais, use `cn()` de `@/utils/cn`.
- **Mobile first, sempre**: a tela é desenhada e escrita primeiro para o celular (375px); telas maiores só acrescentam ajustes.
  - Classe sem prefixo é a do celular. `sm:` (640px), `md:` (768px), `lg:` (1024px) e `xl:` (1280px) acrescentam o que muda daí para cima: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, `type-headline-lg sm:type-display`.
  - Nada de `max-sm:`, `max-md:`… nem de escrever o desktop e "consertar" o celular depois.
  - Teste primeiro em 375px, depois 768px e 1280px. Toque com área mínima de 44px (`h-11`), sem hover como único jeito de chegar a uma ação, e sem rolagem horizontal na página.
- **Fonte**: a Onest vem do Google Fonts (`tokens.css`) com uma reserva de mesma medida (`src/styles/fonts.css`), para a troca de fonte não mexer no layout. Não tire a `Onest Fallback` do `--vj-font`.
- **Cartão só para objeto**: use cartão para o que é uma coisa da viagem (lugar, viagem, parada, despesa), nunca para envolver texto, título ou seção. Texto fica direto sobre o fundo, separado por espaço e tipografia. Ação dentro de painel é linha simples com hover leve (`Button variant="ghost"`), não botão com contorno.
- **Sombra só no que flutua, e discreta**: cartão, formulário e botão se separam do fundo pela cor (branco sobre cinza), não por sombra. Menu e popover usam borda fina (`ring-1 ring-outline`); diálogo e toast podem usar `shadow-float`. Não empilhe sombra, contorno e canto grande no mesmo elemento, nem coloque elemento com sombra dentro de outro com sombra: é o que dá cara de IA. Ficam com sombra os cartões do Descobrir (`shadow-card`/`shadow-hover`) e a pílula ativa da navegação.
- **Tipografia e sombras**: use `type-*` (`type-display`, `type-headline-lg`, `type-title`, `type-body`, `type-label`, `type-number`…) e `shadow-card`, `shadow-hover` e `shadow-float`. Eles vêm de `src/styles/utilities.css`, que só expõe as variáveis `--vj-*`. Não use `text-*`/`font-*` do tema para tipografia: eles não trazem altura de linha.
- **Tokens do DS**: `src/styles/tokens.css` e `src/styles/theme.css` são cópias de `../viajajunto-design/tokens/`. Não edite. Quando o DS mudar, copie de novo.
- **Ícones**: `lucide-react`, `strokeWidth={1.75}`, 18–20px, com `aria-hidden` quando houver texto ao lado. Botão só com ícone exige `aria-label`.
- **Loading é obrigatório**: todo componente que consome API (ou qualquer coisa assíncrona) trata o carregamento. Não existe tela ou botão que "congela" sem feedback.
  - **Leitura (query)**: skeleton com a forma final do conteúdo enquanto `isPending`. Nada de spinner de página inteira nem tela em branco.
  - **Skeleton fiel**: a troca do skeleton pelo conteúdo não pode mexer no layout.
    - Cada cartão com dados tem um `<Nome>Skeleton` que importa as mesmas classes de layout do cartão (`<Nome>/styles.ts`).
    - Cada texto vira `<SkeletonText typography="type-*">` com a mesma tipografia do texto real, que dá a altura de linha exata.
    - Blocos (foto, miniatura) usam `<Skeleton>` com o mesmo tamanho e raio.
    - Ao mudar o cartão, mude o skeleton junto. O teste do skeleton compara as classes com as do cartão.
  - **Ação (mutation, envio de formulário, "Tentar de novo")**: `<Button loading={isPending}>`, que mostra o spinner, bloqueia novos cliques e marca `aria-busy`.
  - **Vazio**: `EmptyState`, com frase útil e a ação principal quando houver.
  - **Erro**: `ErrorState`, que traduz o `ApiError` e oferece "Tentar de novo" com `retrying={isFetching}`.
- **Confirmação (toast)**: toda ação que muda dados e dá certo chama `toast('Despesa adicionada')` (`@/stores/useToastStore`) no `onSuccess`, repetindo o verbo do botão no particípio ("Parada salva", "Avaliação apagada"). Falha de ação sem formulário para mostrar o erro (item de menu, botão de linha) chama `toastError('Não deu para … Tente de novo.')`. Erro de formulário continua no `FormAlert`. O `Toaster` fica no `AppLayout`, na camada de cima (aparece sobre diálogo aberto), some em 4s e é lido pelo leitor de tela. Não precisa de toast quando a própria tela já mostra a mudança no lugar do clique e ela é óbvia ("Marcar todas como lidas").
- **Animações** (Motion: `import * as m from 'motion/react-m'` e use `m.div`, `m.ul`…, nunca `motion.*`, que traz a biblioteca inteira; o `MotionProvider` já está no app):
  - Use os presets de `@/animations/presets`, nunca durações e curvas soltas: `fadeRise` (aparece subindo 8px), `staggerList` (40ms entre itens), `EASE` e `DURATION*` (espelham `--vj-ease` e `--vj-duration*`).
  - **Onde**: entrada das listas de cartões toda vez que a tela abre ou troca de filtro (trocar de filtro é trocar de aba), mesmo com os dados no cache; fade da troca do skeleton pelo conteúdo; fade das fotos ao carregar (o `PlacePhoto` já faz); a linha da jornada "viajando" de parada em parada ao abrir a viagem (`routeDot`, `routeSegment`, `routeLabel`); reveal único do título da página; e transições de estado (abrir diálogo, toast, trocar aba, trocar de mês no calendário).
  - **Listas que mudam por ação** (paradas, atividades, despesas, pessoas): cada item usa o preset `listItem` dentro de `AnimatePresence`, com `initial="hidden" animate="visible" exit="exit"` e o índice em `custom`. O item novo entra subindo e o removido some fechando o espaço, em vez de pular. Não dependa só da variante do pai: item montado depois da lista não recebe a animação dele.
  - **Como**: curto (140–240ms) e com pouco deslocamento. A exceção é a jornada, meio segundo por trecho, porque conta a rota. Movimento serve para orientar, não para enfeitar.
  - **Não faça**: mola que quica, parallax, scroll-jacking, entrada em cada elemento da tela, contadores girando, brilho ou degradê animado decorativo. É o que dá cara de IA.
  - `prefers-reduced-motion` é respeitado pelo `MotionProvider` (`reducedMotion="user"`). Em CSS, use `motion-reduce:`.
  - Este padrão substitui a linha do `DESIGN.md` que dizia que "a única animação de entrada é a linha da jornada". Ela foi escrita quando só existia o protótipo de uma tela.
- **Idioma**: código (nomes de variáveis, funções, arquivos) em inglês. Texto da interface em português do Brasil.
- **Nomes**: pastas de componente e página em `PascalCase`, hooks `useAlgo.ts`, demais arquivos em `camelCase.ts`.

## API e contratos

- **Cliente**: o `api` (`services/api.ts`) é uma instância do Axios. O token vai num interceptor de requisição e o 401 que encerra a sessão num de resposta. O corpo chega como texto e é validado pelo schema no `api`, não pelo `transformResponse` do Axios. Nada fora de `services/api.ts` importa o `axios`.
- **Schema primeiro**: todo contrato do back é um schema zod em `services/<dominio>/schemas.ts` (`destinationSchema`, `destinationListSchema`, `createTripBodySchema`…). O `types.ts` só deriva: `type Destination = z.infer<typeof destinationSchema>`. Campos repetidos entre domínios ficam em `services/catalog/schemas.ts` (ou no domínio dono) e entram com `...schema.shape`.
- **Toda resposta é validada**: `api.get('/destinations/top', { schema: destinationListSchema, params })`. O retorno já sai tipado pelo schema, sem genérico escrito à mão. Campo a mais é descartado; campo faltando ou de outro tipo vira `ApiError` `invalid-response`, com o motivo no console em dev. Rota sem corpo (204) usa `z.undefined()`.
- **`ApiError`** (`services/api.ts`) sempre tem `kind`:
  - `http`: a API respondeu com erro. `status`, `messages` (a lista do 422 vai direto para o formulário) e `retryAfter` (429).
  - `timeout`: passou de `REQUEST_TIMEOUT_MS` (15s, em `constants/http.ts`). A requisição é cancelada. `timeoutMs` sobrescreve por chamada (ex.: upload).
  - `network`: não chegou ao servidor (sem internet, CORS, API fora do ar).
  - `invalid-response`: resposta fora do schema.
- **Cancelamento**: toda leitura recebe o `signal` do React Query (`queryFn: ({ signal }) => getTrips(query, signal)`), que cancela a requisição quando a tela sai antes da resposta. Cancelamento não vira erro na tela.
- **Repetição** (`services/queryClient.ts`): leitura repete 1 vez só em `network` e 5xx. Não repete 4xx (inclui 429), `timeout` (a pessoa já esperou 15s e decide no "Tentar de novo") nem `invalid-response`. Mutation nunca repete sozinha.
- **Cache**: `staleTime` de 30s, sem refetch ao focar a janela. `networkMode: 'always'`: sem internet a tela mostra o erro, em vez de ficar presa no skeleton.
- **Mensagens**: a interface nunca mostra o `message` da API, que vem **em inglês**. Use `ErrorState` ou `getErrorMessage()` (`utils/errorMessage.ts`), que traduz cada `kind` e status. Quando a tela precisa de um texto mais específico (ex.: 409 ao adicionar quem já está na viagem), o hook do formulário traduz o status.
- **Mutations**: hook em `queries.ts` (`useCreateTrip`) que, no `onSuccess`, invalida as chaves afetadas (`queryClient.invalidateQueries({ queryKey: tripKeys.all })`). Nada de atualizar a tela "na mão" copiando a resposta para estado local.

## Formulários

- `react-hook-form` com o schema zod, sempre por `useZodForm(schema, { defaultValues })` (`hooks/useZodForm.ts`). Ele valida ao sair do campo e, depois, a cada mudança, para não mostrar erro enquanto a pessoa digita.
- O schema do formulário fica em `services/<dominio>/schemas.ts` quando é o corpo da API (`createTripBodySchema`), ou na pasta da página quando é só da tela (ex.: a pessoa escolhida na busca do `AddPersonForm`). Os textos de erro do schema já são os da interface, em pt-BR.
- `handleSubmit` chama a mutation. O botão de envio usa `<Button type="submit" loading={isPending}>`. Erro 422 da API vai para os campos ou para o topo do formulário (`setError('root', …)`).
- Sempre `defaultValues` completos (campo controlado desde o início) e `label` ligado ao input (`htmlFor`/`id`).
- **Não chame `form.reset()` depois de salvar** um formulário que continua na tela. Com o React Compiler, o componente não chama `register` de novo depois do reset, e as edições seguintes deixam de chegar ao formulário. Os testes não pegam isso, porque rodam sem o compilador: confira no navegador. Campos com `Controller` ou `setValue` não têm o problema.

## Estado global (zustand)

- Só **estado de cliente**: sessão (token e usuário logado), toasts, preferências e rascunhos que precisam sobreviver à troca de tela. **Dado do servidor fica no React Query**, nunca numa store.
- Uma store por assunto em `src/stores/use<Nome>Store.ts`, declarada com `create` e ações dentro da própria store. Exemplo: `useSessionStore`.
- Guarde o mínimo: nada que dê para derivar de outro estado ou buscar da API. Para persistir (`persist`), escolha os campos com `partialize`.
- Componente lê com seletor (`useSessionStore((state) => state.user)`), nunca a store inteira, para só renderizar quando o campo muda.
- Estado de uma tela só (aba aberta, filtro) fica em `useState` ou na URL (`useSearchParams`), não em store.

## Autenticação

- **Só Google**: o back não tem senha nem cadastro. A conta é criada no primeiro acesso com Google, e o front não tem tela de criar conta (o "Começar a planejar" da Home leva ao login).
- **Sessão** (`stores/useSessionStore.ts`): guarda só o `accessToken` e o `expiresAt`, persistidos no `localStorage` (`viajajunto:session`). Os dados do usuário vêm de `useCurrentUser()` (`/auth/me`, React Query), nunca da store. Para saber se há login, use `useIsAuthenticated()`.
- **Token nas requisições**: o `api` manda o `Authorization: Bearer` sozinho. Token vencido não é enviado.
- **Fim da sessão**: acontece no logout, num 401 de requisição que levou token (expirou ou saiu em outro dispositivo) e no vencimento do token (`useSessionExpiry`, no `AppLayout`). Ao acabar, o cache do React Query é apagado (`clearCacheOnSignOut`, no `main.tsx`), para dados de uma conta não aparecerem para a próxima.
- **Rotas**:
  - Página que exige login entra em `{ Component: RequireAuth, children: [...] }` no `router.tsx`. Sem sessão, ela manda para `/entrar?voltar=<rota atual>`.
  - Entrar fica em `GuestOnly`: quem já entrou vai para o `voltar` (ou a Home). Por isso o login não navega sozinho; basta salvar o token.
  - O `voltar` passa sempre por `getSafeRedirect`, que só aceita caminho interno.
- **Sair** (`useLogout`): `POST /auth/logout` encerra a sessão em todos os dispositivos. A sessão local acaba mesmo se a API falhar.
- **Google**: o botão só aparece com `VITE_GOOGLE_AUTH_ENABLED=true`; sem ele, a tela de entrar avisa que o login não está ligado. O botão guarda o `voltar` no `sessionStorage` e navega para `/auth/google`; o back devolve para o `AUTH_REDIRECT_URL` dele (`/auth/callback`, `AuthCallback`), que lê o token do fragmento e tira ele do histórico.
- **Papel na viagem**: `trip.role` (`OWNER`, `EDITOR` ou `VIEWER`) decide o que aparece. Ação não permitida fica escondida. O papel da conta (`USER` ou `ADMIN`, em `/auth/me`) não muda nada no front: o admin do back só cadastra o catálogo pela API.

## Rotas e páginas

- **Navegação do topo**: Descobrir e Viagens, nessa ordem (Viagens só para quem entrou). O Descobrir vem primeiro por ser a porta de entrada (decisão nossa; o `DESIGN.md` dizia Viagens primeiro).
- **Abas na URL**: tela com abas guarda a aba na URL (`?aba=`). Abrindo já numa aba (F5 ou link), a página rola suave até as abas quando os dados chegam (`useScrollToTabs`).

- Paths em `constants/routes.ts`. Rotas em `src/router.tsx`.
- **Lazy**: toda página nova entra com `lazyPage(() => import('@/pages/<Tela>'))` e vira um arquivo no build. A Home é a exceção, porque é a porta de entrada. Enquanto a próxima página baixa, a atual fica na tela com a barra `NavigationProgress` no topo.
- **Erro**: o `RouteError` é o Error Boundary das rotas. Erro de uma página mantém o topo na tela; erro ao baixar o código de uma página (deploy novo com a aba aberta) pede para recarregar.
- **Título da aba**: toda página renderiza `<title>{pageTitle('Nome')}</title>` (`Nome · ViajaJunto`).
- **Acessibilidade do layout**: o `AppLayout` tem o link "Pular para o conteúdo" (`SkipLink`) e o `<main id="conteudo">`. O scroll volta ao topo na troca de página (`ScrollRestoration`).

## Variáveis de ambiente

- Toda `VITE_*` é declarada em `src/types/env.d.ts` e validada com zod em `constants/env.ts`. O código lê de `env` (`env.VITE_API_URL`), nunca de `import.meta.env` direto.
- Em produção, variável faltando ou inválida quebra o app na carga, com a causa no console. Fora da produção, a URL da API cai em `http://localhost:3000/api`.
- `.env.example` lista todas. Nunca commite `.env`.

## Boas práticas de código (o lint cobre)

- **Funções pequenas**: no máximo 3 parâmetros (mais que isso, receba um objeto), 3 níveis de bloco aninhado e 300 linhas por arquivo (testes fora). Passou disso, quebre em hook, util ou subcomponente.
- **Fluxo claro**: retorno antecipado em vez de `else` depois de `return`; nada de ternário aninhado (use `if` ou um mapa `Record`); `if` sempre com chaves.
- **Sem mutação de parâmetro** e sem `throw` de coisa que não é `Error`.
- **React**: sem índice como `key`, sem fragment inútil, sem componente declarado dentro de outro, sem objeto novo como `value` de Context a cada render, sem `dangerouslySetInnerHTML`. Link externo com `target="_blank"` leva `rel="noreferrer"`.
- **Imports**: sem ciclo entre módulos (`import/no-cycle`).
- **Constantes com nome**: número ou texto que carrega regra (limite, tempo, mensagem) vira constante com nome (`REQUEST_TIMEOUT_MS`, `TOP_DESTINATIONS_LIMIT`), não fica solto no meio do código.

## Lint e formatação

- **oxlint** (`.oxlintrc.json`) cuida das regras de código:
  - alias obrigatório e imports no topo
  - sem duplicados, sem variáveis não usadas, sem `any`
  - `eqeqeq`, `prefer-const`, `curly`, sem `!` e `interface` para objetos
  - tamanho e complexidade (`max-params`, `max-depth`, `max-lines`), sem ternário aninhado e sem `else` depois de `return`
  - regras de hooks e de React (`key`, fragment, componente aninhado, Context), tudo com `function` e nada de class component
  - sem import circular
  - acessibilidade (`jsx-a11y`)
- **Prettier** (`.prettierrc`) cuida da formatação:
  - aspas simples, e duplas no JSX
  - parênteses sempre na arrow function
  - vírgula final em objetos, arrays e imports, mas nunca nos argumentos
  - no máximo uma linha em branco
  - ordem das classes Tailwind
- O pre-commit roda os dois nos arquivos staged. Nunca use `--no-verify`.

## Testes

- **Stack**: Vitest + Testing Library + MSW (`src/test/`: `setup.ts`, `server.ts` com os handlers padrão da API, `fixtures.ts` com `build*()` e `render.tsx` com `renderWithProviders` e `createTestQueryClient`, que usa o cliente do app sem repetição).
- **Fixtures** seguem o schema: resposta mockada fora do contrato quebra o teste como quebraria o app.
- **Onde**: ao lado do que testa, como `index.test.tsx` na pasta do componente e `format.test.ts` ao lado de `format.ts`.
- **O quê**:
  - Todo componente, página, hook, service e util novo entra com teste.
  - Páginas testam os estados de carregando, sucesso, vazio e erro com a API mockada pelo MSW. Para sobrescrever uma resposta, use `server.use(http.get(apiUrl('/rota'), ...))`.
  - Requisição sem handler quebra o teste (`onUnhandledFrame: 'error'`).
- **Como**: busque por papel e nome acessível (`getByRole('button', { name: 'Salvar' })`), não por classe ou `data-testid`. Interação com `userEvent`.
- **Cobertura**: o quality gate do SonarCloud exige **80% no código novo**. O CI roda `npm run test:coverage` e envia o `coverage/lcov.info` para o Sonar.

```bash
npm run typecheck     # tsc
npm run lint          # oxlint (avisos também falham)
npm run lint:fix
npm run format        # prettier --write
npm run format:check  # o mesmo que o CI roda
npm run test          # vitest
npm run test:watch
npm run test:coverage # o mesmo que o CI roda antes do Sonar
npm run build
```

## Git

- **Fluxo**: `<tipo>/<descricao>` → PR para `staging` (squash) → PR `staging` → `main` (merge commit).
  - `staging` é a branch default e de integração. Toda branch sai dela e volta para ela.
  - `main` é a versão estável e só recebe PR vindo da `staging`.
  - Nunca commite direto na `main` nem na `staging`. As duas são protegidas: exigem PR, 1 aprovação e os checks verdes.
- **Branch**: `<tipo>/<descricao-em-portugues>`, ex.: `feat/tela-viagens`, `fix/redirect-login`.
- **Commit**: Conventional Commits em português, no imperativo e em minúsculas, ex.: `feat: adiciona listagem de viagens`. Tipos: `feat`, `fix`, `refactor`, `style`, `chore`, `docs`, `test`, `perf`, `ci`, `build`.
- **PR**: draft, base `staging`, título `feat: Tela de viagens`, corpo pelo `.github/pull_request_template.md`. O título vira a mensagem do commit no squash, por isso o CI valida o formato.
- **Checks** (obrigatórios para o merge):
  - `.github/workflows/ci.yml`: lint e formatação, typecheck, build, `npm audit` (falha em vulnerabilidade alta ou crítica) e SonarQube (testes com cobertura + quality gate do SonarCloud, configurado em `sonar-project.properties`)
  - `.github/workflows/pr-rules.yml`: título do PR em Conventional Commits e, na `main`, origem `staging`
- **Comandos do Claude**: `/commit` e `/pr` (em `.claude/commands/`).

## Deploy

- Vercel, com `vercel.json`: toda rota cai no `index.html` (SPA), os arquivos de `assets/` ficam em cache por 1 ano (o nome muda a cada build) e as respostas levam headers de segurança.
- Configure `VITE_API_URL` no projeto da Vercel e adicione o domínio do front ao `CORS_ORIGINS` do back.
- O build separa React, router, React Query e zod em arquivos próprios (`vite.config.ts`), que ficam em cache entre os deploys do app.
