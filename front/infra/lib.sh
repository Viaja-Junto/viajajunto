#!/usr/bin/env bash
# Configuração comum dos scripts de deploy do front.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${TARGET:-ministack}"
STACK="viajajunto-front"
API_URL="${API_URL:-http://localhost:3000/api}"
ENDPOINT="${AWS_ENDPOINT_URL:-http://localhost:4566}"

if [ "$TARGET" = "ministack" ]; then
  # Credenciais de mentira: o MiniStack não confere (as mesmas do back).
  export AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-test}"
  export AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-test}"
fi
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-us-east-1}"
export AWS_PAGER=""

log() { printf '\n\033[1;36m▸ %s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
die() {
  printf '\n\033[31m✗ %s\033[0m\n' "$*" >&2
  exit 1
}

is_ministack() { [ "$TARGET" = "ministack" ]; }

# Na AWS de verdade, o AWS CLI usa o endpoint padrão; no MiniStack, o do emulador.
awsl() {
  if is_ministack; then
    aws --endpoint-url "$ENDPOINT" "$@"
  else
    aws "$@"
  fi
}

ministack_up() { curl -fsS "$ENDPOINT/_ministack/health" >/dev/null 2>&1; }

stack_output() {
  awsl cloudformation describe-stacks --stack-name "$STACK" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

# No MiniStack, cada distribuição responde em http://<id>.cloudfront.localhost:4566
# (o Chrome resolve *.localhost sozinho). Na AWS, https://<id>.cloudfront.net.
site_url() {
  if is_ministack; then
    printf 'http://%s.localhost:%s' "${1%.net}" "${ENDPOINT##*:}"
  else
    printf 'https://%s' "$1"
  fi
}
