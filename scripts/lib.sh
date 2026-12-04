#!/usr/bin/env bash
# Funções comuns dos scripts do monorepo.

log() { printf '\n\033[1;36m▸ %s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
die() {
  printf '\n\033[31m✗ %s\033[0m\n' "$*" >&2
  exit 1
}
need() { command -v "$1" >/dev/null || die "$1 não encontrado. Veja os pré-requisitos no README."; }

# Login com Google só aparece se o back tiver as credenciais (variáveis ou back/.env).
google_enabled() {
  local id="${GOOGLE_CLIENT_ID:-}"
  if [[ -z "$id" && -f "$ROOT/back/.env" ]]; then
    id=$(grep -E '^GOOGLE_CLIENT_ID=' "$ROOT/back/.env" | tail -1 | cut -d= -f2- | tr -d '"' || true)
  fi
  [[ -n "$id" && "$id" != demo-* ]] && echo true || echo false
}

# Instala as dependências do front (uma vez) e grava front/.env.local: o endereço da API, o login
# com Google e o token da conta de demonstração.
front_setup() {
  local api_url="$1"
  if [[ ! -d "$ROOT/front/node_modules" ]]; then
    (cd "$ROOT/front" && npm ci --no-audit --no-fund)
  fi
  cat >"$ROOT/front/.env.local" <<ENV
# Gerado por scripts/*.sh: o endereço da API e se o login com Google aparece.
VITE_API_URL=$api_url
VITE_GOOGLE_AUTH_ENABLED=$(google_enabled)
# Mostra "Entrar na conta de demonstração" na tela de login (assinado com o JWT_SECRET da API).
VITE_DEMO_TOKEN=$(node "$ROOT/scripts/login.mjs" --token)
ENV
  ok "front/.env.local (login com Google: $(google_enabled))"
}
