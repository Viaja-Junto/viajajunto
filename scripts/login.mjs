// Imprime um link que entra no app como a conta de demonstração, sem precisar do Google.
//
//   node scripts/login.mjs                                  # front local (http://localhost:5173)
//   FRONT_URL=http://<id>.cloudfront.localhost:4566 node scripts/login.mjs
//   node scripts/login.mjs --token                          # só o token (vai para VITE_DEMO_TOKEN)
//
// O token é assinado com o mesmo JWT_SECRET da API (o padrão é o do modo de demonstração do back).
import { createHmac } from 'node:crypto';

/** A conta dona das viagens de demonstração (seed/data.sql). */
const DEMO_USER = { id: 'cd0c2004-48e5-400c-8f6b-73126ea4760d', email: 'demo@viajajunto.dev' };
const DEFAULT_SECRET = 'viajajunto-demo-jwt-secret-not-for-production-use';
/** Validade do token: 30 dias (os scripts geram outro a cada subida). */
const EXPIRES_IN = 30 * 86400;

const secret = process.env.JWT_SECRET || DEFAULT_SECRET;
const front = (process.env.FRONT_URL || 'http://localhost:5173').replace(/\/+$/, '');
const now = Math.floor(Date.now() / 1000);
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const header = b64({ alg: 'HS256', typ: 'JWT' });
const payload = b64({ sub: DEMO_USER.id, email: DEMO_USER.email, iat: now, exp: now + EXPIRES_IN });
const signature = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');

const token = `${header}.${payload}.${signature}`;

if (process.argv.includes('--token')) {
  console.log(token);
  process.exit(0);
}

console.log(
  `${front}/auth/callback#access_token=${token}&token_type=Bearer&expires_in=${EXPIRES_IN}`
);
