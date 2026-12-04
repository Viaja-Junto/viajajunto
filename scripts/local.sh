#!/usr/bin/env bash
# Modo local: banco, S3 (MiniStack) e API em Docker; o front com o servidor de desenvolvimento.
#
#   ./scripts/local.sh          # sobe tudo e abre o front em http://localhost:5173
#   ./scripts/local.sh down     # para os containers (mantém os dados)
#   ./scripts/local.sh reset    # para e apaga os dados (na próxima subida, o seed carrega de novo)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT/scripts/lib.sh"

# Nome próprio para o projeto do Docker: o volume do banco não se mistura com o de outro
# compose chamado "viajajunto" na mesma máquina. (O modo MiniStack usa o nome original, porque
# o deploy dos colegas depende da rede viajajunto_default.)
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-viajajunto-local}"

COMPOSE=(docker compose
  -f "$ROOT/back/docker-compose.yml"
  -f "$ROOT/back/docker-compose.demo.yml"
  -f "$ROOT/seed/docker-compose.seed.yml")

case "${1:-up}" in
  down)
    "${COMPOSE[@]}" down
    exit 0
    ;;
  reset)
    "${COMPOSE[@]}" down -v
    exit 0
    ;;
esac

# O mesmo segredo da API e do link de login (scripts/login.mjs).
export JWT_SECRET="${JWT_SECRET:-viajajunto-demo-jwt-secret-not-for-production-use}"

need docker
need node
need npm
docker info >/dev/null 2>&1 || die "O Docker não está rodando. Abra o Docker e tente de novo."

log "Back: banco, MiniStack (S3), migrações, seed e API (Docker)"
"${COMPOSE[@]}" up -d --build --wait
ok "API em http://localhost:3000/api (Swagger em http://localhost:3000/docs)"

log "Front: dependências e configuração"
front_setup "http://localhost:3000/api"

log "Pronto"
printf '  Front:  http://localhost:5173\n'
printf '  API:    http://localhost:3000/api\n'
printf '  Fotos:  http://localhost:4566/viajajunto-photos-000000000000/catalog/\n\n'
printf '  Entrar sem Google (conta de demonstração), abra este link depois que o front subir:\n\n'
printf '  %s\n\n' "$(node "$ROOT/scripts/login.mjs")"
printf '  Para parar: Ctrl+C (front) e ./scripts/local.sh down (back).\n\n'

cd "$ROOT/front"
exec npm run dev -- --port 5173 --strictPort
