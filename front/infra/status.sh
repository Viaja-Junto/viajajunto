#!/usr/bin/env bash
# Mostra o front publicado: stack, distribuição e endereço.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

if ! awsl cloudformation describe-stacks --stack-name "$STACK" >/dev/null 2>&1; then
  warn "stack $STACK não existe. Rode: npm run aws:deploy"
  exit 0
fi

DISTRIBUTION_ID=$(stack_output DistributionId)
log "Stack $STACK ($TARGET)"
printf '  Bucket:       %s (%s arquivos)\n' "$(stack_output BucketName)" \
  "$(awsl s3 ls "s3://$(stack_output BucketName)" --recursive | wc -l | tr -d ' ')"
printf '  Distribuição: %s (%s)\n' "$DISTRIBUTION_ID" \
  "$(awsl cloudfront get-distribution --id "$DISTRIBUTION_ID" --query 'Distribution.Status' --output text)"
printf '  Endereço:     %s\n' "$(site_url "$(stack_output DistributionDomain)")"
