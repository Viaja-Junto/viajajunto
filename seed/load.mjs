// Carrega os dados de demonstração (data.sql) no banco e envia as fotos (fotos/) para o bucket S3.
//
// Roda dentro da imagem do back (viajajunto-migrate:local), que já tem o driver do Postgres (pg)
// e o SDK do S3, com esta pasta montada em /seed:
//
//   DATABASE_URL=postgresql://...  S3_ENDPOINT=http://ministack:4566  node /seed/load.mjs
//
// Só carrega os dados num banco sem usuários (rodar de novo não duplica nada).
// As fotos são enviadas sempre: o MiniStack perde o bucket quando o Docker reinicia.
// Restaurantes e hospedagens do seed são fictícios: recebem fotos ilustrativas (fotos/generic/).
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
/** Endereço público do bucket, o que o navegador usa (o MiniStack na porta 4566). */
const PUBLIC_URL = process.env.S3_PUBLIC_URL ?? `http://localhost:4566/${BUCKET}`;
/** Pastas de fotos enviadas ao bucket, dentro de fotos/. */
const PHOTO_DIRS = ['destinations', 'activities', 'generic/food', 'generic/lodging'];
/** Tipo de atividade -> pasta das fotos ilustrativas. */
const GENERIC = { FOOD: 'generic/food', LODGING: 'generic/lodging' };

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
  for (const kind of PHOTO_DIRS) {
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

/**
 * Dá uma foto ilustrativa a cada restaurante e hospedagem sem foto. Cada destino começa num ponto
 * diferente da lista e os itens dele seguem em sequência: na mesma cidade, as fotos não se repetem.
 */
async function assignGenericPhotos() {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  let total = 0;
  for (const [type, dir] of Object.entries(GENERIC)) {
    const count = readdirSync(join(SEED_DIR, 'fotos', dir)).length;
    const { rowCount } = await db.query(
      `WITH ranked AS (
         SELECT id,
                (abs(hashtext(destination_catalog_id::text)) +
                 row_number() OVER (PARTITION BY destination_catalog_id ORDER BY name)) % $2 + 1 AS n
           FROM activity_catalog
          WHERE type = $1 AND photo_url IS NULL
       )
       UPDATE activity_catalog a
          SET photo_url = $3 || '/' || lpad(ranked.n::text, 2, '0') || '.jpg'
         FROM ranked
        WHERE a.id = ranked.id`,
      [type, count, `${PUBLIC_URL}/${PREFIX}/${dir}`]
    );
    total += rowCount;
  }
  console.log(`Fotos ilustrativas: ${total} restaurantes e hospedagens sem foto receberam uma.`);
  await db.end();
}

await loadData();
await uploadPhotos();
await assignGenericPhotos();
