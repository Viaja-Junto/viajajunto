#!/usr/bin/env bash
# Publica o front no CloudFront + S3. Padrão: MiniStack (AWS emulada, sem conta e sem custo).
#   npm run aws:deploy                          # MiniStack, API em http://localhost:3000/api
#   API_URL=http://localhost:3001/api npm run aws:deploy   # outra API (libere o site no CORS dela)
#   TARGET=aws npm run aws:deploy               # AWS de verdade (credenciais do AWS CLI)
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

check_prereqs() {
  command -v aws >/dev/null || die "AWS CLI não encontrado. Instale com: brew install awscli"
  command -v npm >/dev/null || die "npm não encontrado."
  if is_ministack && ! ministack_up; then
    die "MiniStack fora do ar em $ENDPOINT. Suba pelo back: npm run aws:up (na pasta ViajaJunto-Back)."
  fi
  ok "pré-requisitos ($TARGET)"
}

build() {
  log "Build com VITE_API_URL=$API_URL"
  (cd "$ROOT" && VITE_API_URL="$API_URL" npm run build >"$ROOT/infra/.build.log" 2>&1) \
    || die "o build falhou; veja infra/.build.log"
  ok "dist/ pronto"
}

deploy_stack() {
  log "CloudFormation: bucket + CloudFront ($STACK)"
  awsl cloudformation deploy --stack-name "$STACK" \
    --template-file "$ROOT/infra/cloudformation/frontend.yaml" \
    --parameter-overrides "Target=$TARGET" \
    --no-fail-on-empty-changeset >/dev/null
  BUCKET=$(stack_output BucketName)
  DISTRIBUTION_ID=$(stack_output DistributionId)
  DISTRIBUTION_DOMAIN=$(stack_output DistributionDomain)
  ok "bucket $BUCKET, distribuição $DISTRIBUTION_ID"
}

upload() {
  log "Enviando dist/ para s3://$BUCKET"
  # assets/ muda de nome a cada build: cache de 1 ano.
  awsl s3 sync "$ROOT/dist/assets" "s3://$BUCKET/assets" --delete \
    --cache-control "public, max-age=31536000, immutable" >/dev/null
  # O resto (index.html, ícones, robots.txt) sem cache, para a versão nova chegar logo.
  awsl s3 sync "$ROOT/dist" "s3://$BUCKET" --delete --exclude "assets/*" \
    --cache-control "no-cache" >/dev/null
  ok "$(find "$ROOT/dist" -type f | wc -l | tr -d ' ') arquivos enviados"
}

invalidate() {
  awsl cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" >/dev/null \
    && ok "cache do CloudFront invalidado" \
    || warn "não deu para invalidar o cache (o deploy segue valendo)"
}

summary() {
  local url
  url=$(site_url "$DISTRIBUTION_DOMAIN")
  log "Pronto"
  printf '  Front:  %s\n  API:    %s\n' "$url" "$API_URL"
  printf '\n  O back precisa aceitar esse endereço no CORS. No .env do back:\n'
  printf '    CORS_ORIGINS=http://localhost:5173,%s\n' "$url"
  printf '  e reinicie a API.\n'
}

check_prereqs
build
deploy_stack
upload
invalidate
summary
