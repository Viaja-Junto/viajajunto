#!/usr/bin/env bash
# Sobe o back (viaja-junto.server) no MiniStack usando o deploy dos colegas (back/infra/deploy.sh),
# sem alterar o código deles. Chamado por scripts/ministack.sh, com FRONT_URL definido.
#
# Diferenças em relação ao deploy original:
#   1. O CORS e o retorno do login incluem o site do CloudFront (FRONT_URL).
#   2. O MiniStack devolve um healthCheck vazio na task do ECS, e o AWS CLI não aceita registrá-lo
#      de volta: o campo vazio é retirado antes.
#   3. Os dados vêm do nosso seed (seed/data.sql e seed/fotos/), não do seed dos colegas.
#   4. A API responde 404 na raiz /api: a espera confere uma rota de verdade.
set -euo pipefail
MONO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONT_URL="${FRONT_URL:?defina FRONT_URL}"

# Define as funções do deploy dos colegas sem executar o main.
source "$MONO/back/infra/deploy.sh"

awsl() {
  if [[ "${1:-} ${2:-}" == "ecs register-task-definition" ]]; then
    node -e 'const f=process.argv[1],fs=require("fs"),t=JSON.parse(fs.readFileSync(f));
      for (const c of t.containerDefinitions) if (!c.healthCheck?.command) delete c.healthCheck;
      fs.writeFileSync(f, JSON.stringify(t));' "$OUT/taskdef.json"
  fi
  aws --endpoint-url "$ENDPOINT" "$@"
}

deploy_app() {
  log "CloudFormation: application stack"
  awsl cloudformation deploy --stack-name viajajunto-app \
    --template-file "$ROOT/infra/cloudformation/app.yaml" \
    --capabilities CAPABILITY_NAMED_IAM --no-fail-on-empty-changeset \
    --parameter-overrides \
      Image="$IMAGE" DbHost="$DB_HOST" DbPort="$DB_PORT" \
      DbName="$DB_NAME" DbUser="$DB_USER" DbPassword="$DB_PASSWORD" \
      HostPort="$HOST_PORT" \
      GoogleClientId="$GOOGLE_CLIENT_ID" GoogleClientSecret="$GOOGLE_CLIENT_SECRET" \
      JwtSecret="$JWT_SECRET" \
      AuthRedirectUrl="$FRONT_URL/auth/callback" \
      CorsOrigins="$FRONT_URL,http://localhost:5173" >/dev/null
  ok "stack viajajunto-app (CORS e login: $FRONT_URL)"
}

seed_data() {
  log "Seed: dados de demonstração no RDS e fotos no bucket"
  local bucket
  bucket=$(awsl cloudformation describe-stacks --stack-name viajajunto-app \
    --query "Stacks[0].Outputs[?OutputKey=='PhotosBucketName'].OutputValue" --output text)
  docker run --rm --network "$NETWORK" \
    -v "$MONO/seed:/seed:ro" \
    -e DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME" \
    -e S3_BUCKET="$bucket" -e S3_ENDPOINT="http://ministack:4566" \
    -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_REGION="$AWS_DEFAULT_REGION" \
    viajajunto-migrate:local node /seed/load.mjs
}

wait_for_api() {
  log "Esperando a API em http://localhost:$HOST_PORT/api"
  for _ in $(seq 1 90); do
    if curl -fsS "http://localhost:$HOST_PORT/api/destination-catalog?limit=1" >/dev/null 2>&1; then
      ok "API respondendo"
      return
    fi
    sleep 2
  done
  die "A API não respondeu em 3 minutos. Veja os containers: docker ps -a | grep ministack-ecs"
}

check_prereqs
create_database
deploy_registry
push_image
run_migrations
deploy_app
fix_task_secrets
seed_data
wait_for_api
