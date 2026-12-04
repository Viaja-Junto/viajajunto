#!/usr/bin/env bash
# Modo MiniStack: tudo na AWS emulada, sem conta e sem custo.
#   Front: S3 + CloudFront (front/infra).
#   Back:  RDS + ECR + ECS + Secrets Manager + S3 (back/infra/deploy.sh, dos colegas).
#   Dados: seed/data.sql no RDS e seed/fotos/ no bucket de fotos.
#
#   ./scripts/ministack.sh          # sobe tudo (rodar de novo atualiza)
#   ./scripts/ministack.sh down     # apaga as stacks e desliga o MiniStack
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT/scripts/lib.sh"

export AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-test}"
export AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-test}"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-us-east-1}"
export AWS_PAGER=""
ENDPOINT="http://localhost:4566"
API_URL="http://localhost:3000/api"

# A API exige essas três variáveis. Sem credenciais do Google, valores de mentira bastam:
# o login é feito pelo link da conta de demonstração (scripts/login.mjs).
export JWT_SECRET="${JWT_SECRET:-viajajunto-demo-jwt-secret-not-for-production-use}"
if [[ "$(google_enabled)" == false ]]; then
  export GOOGLE_CLIENT_ID="demo-client-id.apps.googleusercontent.com"
  export GOOGLE_CLIENT_SECRET="demo-client-secret"
fi

if [[ "${1:-up}" == down ]]; then
  (cd "$ROOT/front" && npm run -s aws:destroy) || true
  (cd "$ROOT/back" && npm run -s aws:destroy) || true
  (cd "$ROOT/back" && docker compose --profile aws rm --stop --force ministack) || true
  exit 0
fi

need docker
need node
need npm
need aws
docker info >/dev/null 2>&1 || die "O Docker não está rodando. Abra o Docker e tente de novo."

log "MiniStack (AWS emulada em Docker, porta 4566)"
(cd "$ROOT/back" && docker compose --profile aws up -d --wait ministack)
ok "no ar em $ENDPOINT"

log "Front: build e publicação no S3 + CloudFront"
front_setup "$API_URL"
(cd "$ROOT/front" && API_URL="$API_URL" VITE_GOOGLE_AUTH_ENABLED="$(google_enabled)" npm run -s aws:deploy)
DOMAIN=$(aws --endpoint-url "$ENDPOINT" cloudformation describe-stacks --stack-name viajajunto-front \
  --query "Stacks[0].Outputs[?OutputKey=='DistributionDomain'].OutputValue" --output text)
FRONT_URL="http://${DOMAIN%.net}.localhost:4566"
ok "site em $FRONT_URL"

log "Back: RDS, ECR, ECS e S3 (deploy dos colegas, com o CORS e o login apontando para o site)"
FRONT_URL="$FRONT_URL" bash "$ROOT/scripts/ministack-back.sh"

log "Pronto"
printf '  Front:  %s   (abra no Chrome: *.localhost resolve sozinho)\n' "$FRONT_URL"
printf '  API:    %s   (rodando no ECS)\n' "$API_URL"
printf '  Fotos:  %s/viajajunto-photos-000000000000/catalog/   (bucket S3)\n\n' "$ENDPOINT"
printf '  Entrar sem Google (conta de demonstração):\n\n'
printf '  %s\n\n' "$(FRONT_URL="$FRONT_URL" node "$ROOT/scripts/login.mjs")"
