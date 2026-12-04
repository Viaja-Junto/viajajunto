## O que mudou e por quê

<!-- Resumo curto da mudança e o motivo. -->

## Evidências

<!-- Prints ou vídeo para mudanças de UI. Remova se não se aplica. -->

## Regras de negócio

<!-- Alguma regra nova ou alterada? Diga se foi registrada em docs/REGRAS_DE_NEGOCIO.md. -->

- [ ] Nenhuma regra de negócio nova
- [ ] Regra nova/alterada registrada em `docs/REGRAS_DE_NEGOCIO.md`

## Checklist

- [ ] Segue o `DESIGN.md` do design system (tokens do tema, sem hex/px soltos)
- [ ] Telas com dados têm estados de carregando (skeleton), vazio e erro
- [ ] Botões que chamam a API mostram loading (`<Button loading>`)
- [ ] Contratos novos da API têm schema zod em `services/<dominio>/schemas.ts` (tipos via `z.infer`)
- [ ] Página nova entra com `lazyPage` e `<title>{pageTitle(...)}</title>`
- [ ] Código novo tem teste (cobertura ≥ 80% no Sonar)
- [ ] Mobile first: classes sem prefixo para o celular, `sm:`/`md:`/`lg:` para cima, sem `max-*:`
- [ ] Testado em 375px, 768px e 1280px
- [ ] Sem erros no console do navegador
- [ ] `typecheck`, `lint`, `format:check`, `test` e `build` passam
- [ ] A branch representa uma única tarefa e não depende de outra branch

## Exceções

<!-- Justifique os itens não marcados. -->
