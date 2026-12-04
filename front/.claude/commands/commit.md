---
description: Commita as mudanças seguindo os padrões do ViajaJunto-Front (Conventional Commits pt-BR) e valida regras de negócio
---

Commite as mudanças atuais seguindo os padrões do `CLAUDE.md`.

## Passos

1. Rode em paralelo `git status`, `git diff`, `git diff --staged`, `git branch --show-current` e `git log --oneline -5`.
2. **Branch**: se estiver na `main` ou na `staging`, não commite. Sugira um nome no padrão `<tipo>/<descricao-em-portugues>` (ex.: `feat/tela-viagens`) e pergunte antes de criar a branch a partir da `staging` atualizada.
3. **Regras de negócio**: leia `docs/REGRAS_DE_NEGOCIO.md` e compare com o diff. Procure comportamento de produto que o código passou a impor: permissões por papel, validações, cálculos, estados, textos com regra, fluxos.
   - Se encontrar uma regra nova ou alterada que não está no doc, mostre ao usuário: a regra em uma frase, onde ela aparece no código, e a sua recomendação (registrar ou não) com o motivo.
   - Só edite o doc com aprovação. Se aprovado, a edição entra neste mesmo commit.
   - Se não houver nada, diga em uma linha que não encontrou regra nova.
4. **Checagens**: rode `npm run typecheck`, `npm run lint` e `npm run test`. Se falhar, mostre o erro e pare. Não commite com erro.
5. **Stage**: adicione só os arquivos relevantes à mudança, pelo nome. Nunca `.env`, `dist/`, `node_modules/` nem `*.tsbuildinfo`.
6. **Mensagem** em Conventional Commits, em português, no imperativo e em minúsculas:
   - Tipos: `feat`, `fix`, `refactor`, `style`, `chore`, `docs`, `test`, `perf`, `ci`, `build`
   - Assunto com até 72 caracteres, ex.: `feat: adiciona listagem de viagens`
   - Corpo só quando o porquê não for óbvio
   - Sem trailer `Co-Authored-By`
7. Commite com HEREDOC e mostre o `git log --oneline -1`. Se o pre-commit (lint-staged) falhar, corrija e crie um commit novo. Nunca use `--no-verify` nem `--amend`.
