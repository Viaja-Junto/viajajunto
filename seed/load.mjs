// Carrega os dados de demonstração (data.sql) no banco e envia as fotos (fotos/) para o bucket S3.
//
// Roda dentro da imagem do back (viajajunto-migrate:local), que já tem o driver do Postgres (pg)
// e o SDK do S3, com esta pasta montada em /seed:
//
//   DATABASE_URL=postgresql://...  S3_ENDPOINT=http://ministack:4566  node /seed/load.mjs
//
// Só carrega os dados num banco sem usuários (rodar de novo não duplica nada).
// As fotos são enviadas sempre: o MiniStack perde o bucket quando o Docker reinicia.
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire('/app/package.json');
const { Client } = require('pg');
const {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} = require('@aws-sdk/client-s3');

const SEED_DIR = new URL('.', import.meta.url).pathname;
const BUCKET = process.env.S3_BUCKET ?? 'viajajunto-photos-000000000000';
const PREFIX = 'catalog';

async function loadData() {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const { rows } = await db.query('SELECT count(*)::int AS n FROM "user"');

  if (rows[0].n > 0) {
    console.log(`Dados: o banco já tem ${rows[0].n} usuários, nada a carregar.`);
    await db.end();
    return;
  }

  const sql = readFileSync(join(SEED_DIR, 'data.sql'), 'utf8');
  await db.query('BEGIN');
  // Os INSERTs não vêm na ordem das chaves estrangeiras: confere só no fim da transação.
  await db.query('SET LOCAL session_replication_role = replica');
  await db.query(sql);
  await db.query('COMMIT');
  const count = async (table) =>
    (await db.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n;
  console.log(
    `Dados: ${await count('"user"')} usuários, ${await count('trip')} viagens, ` +
      `${await count('destination_catalog')} destinos, ${await count('activity_catalog')} atividades.`
  );
  await db.end();
}

async function uploadPhotos() {
  const s3 = new S3Client({
    endpoint: process.env.S3_ENDPOINT ?? 'http://ministack:4566',
    region: process.env.AWS_REGION ?? 'us-east-1',
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'test',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'test',
    },
  });

  try {
    await s3.send(new HeadBucketCommand({ Bucket: BUCKET }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket: BUCKET }));
  }

  // Leitura pública: o navegador abre as fotos direto do bucket.
  await s3.send(
    new PutBucketPolicyCommand({
      Bucket: BUCKET,
      Policy: JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: '*',
            Action: 's3:GetObject',
            Resource: `arn:aws:s3:::${BUCKET}/*`,
          },
        ],
      }),
    })
  );

  let sent = 0;
  for (const kind of ['destinations', 'activities']) {
    for (const file of readdirSync(join(SEED_DIR, 'fotos', kind))) {
      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: `${PREFIX}/${kind}/${file}`,
          Body: readFileSync(join(SEED_DIR, 'fotos', kind, file)),
          ContentType: 'image/jpeg',
          CacheControl: 'public, max-age=31536000',
        })
      );
      sent++;
    }
  }
  console.log(`Fotos: ${sent} enviadas para s3://${BUCKET}/${PREFIX}/`);
}

await loadData();
await uploadPhotos();
