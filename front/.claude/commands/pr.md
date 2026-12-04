---
description: Faz push da branch e abre um PR draft no padrão do ViajaJunto-Front
---

Abra um pull request da branch atual seguindo os padrões do `CLAUDE.md`.

## Passos

1. Rode `git fetch origin staging` e depois, em paralelo, `git status`, `git branch --show-current`, `git log --oneline origin/staging..HEAD` e `git diff origin/staging...HEAD --stat`.
   - Se estiver na `main` ou na `staging`, pare e avise. O PR de `staging` → `main` é aberto manualmente.
   - Se houver mudanças não commitadas, pergunte se é para rodar `/commit` antes.
   - Se já existir um PR para a branch (`gh pr view`), mostre a URL e pare.
2. **Regras de negócio**: leia `docs/REGRAS_DE_NEGOCIO.md` e compare com o `git diff origin/staging...HEAD` completo, do mesmo jeito que o `/commit` faz. Se houver regra nova ou alterada não registrada, mostre ao usuário com a sua recomendação e só edite o doc (em um commit `docs: ...`) se ele aprovar.
3. **Checagens**: rode `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:coverage` (o Sonar exige 80% de cobertura no código novo) e `npm run build`. Se algo falhar, mostre o erro e pare.
4. **Push**: `git push -u origin <branch>`.
5. **Título** em Conventional Commits, em português, com a primeira letra da descrição maiúscula. Derive o título dos commits, ou da branch se houver um commit só. Ex.: `feat: Tela de viagens`.
6. **Corpo**: siga `.github/pull_request_template.md`, mantendo todas as seções.
   - Preencha "O que mudou e por quê" a partir dos commits e do diff.
   - Marque só os itens do checklist que você verificou de fato, como as checagens do passo 3 e a seção de regras de negócio.
   - Deixe sem marcar o que depende do usuário (prints, teste nas larguras, console) e mencione isso em "Exceções".
   - Não adicione linha de atribuição (ex.: "Generated with Claude Code") no corpo.
7. Crie com `gh pr create --draft --assignee @me --base staging --title "..." --body "$(cat <<'EOF' ... EOF)"`. Não adicione revisores.
8. Retorne a URL do PR e liste o que ficou pendente para o usuário conferir.
