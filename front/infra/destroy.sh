#!/usr/bin/env bash
# Apaga o front publicado: esvazia o bucket e remove a stack (CloudFront e S3).
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

if ! awsl cloudformation describe-stacks --stack-name "$STACK" >/dev/null 2>&1; then
  ok "nada para apagar (stack $STACK não existe)"
  exit 0
fi

BUCKET=$(stack_output BucketName)
log "Esvaziando s3://$BUCKET"
awsl s3 rm "s3://$BUCKET" --recursive >/dev/null || true
log "Removendo a stack $STACK"
awsl cloudformation delete-stack --stack-name "$STACK"
awsl cloudformation wait stack-delete-complete --stack-name "$STACK"
ok "front removido"
