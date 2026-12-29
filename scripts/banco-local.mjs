// Supabase local sem Docker (Linux/WSL x64): Postgres, PostgREST e Auth oficiais, mais uma pasta para as fotos.
// Uso: npm run banco:local            Para recomeçar do zero: apague a pasta .banco-local/dados
import { createHmac } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { createServer, request } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { subirPostgres, prepararBanco } from './pg.mjs';

const raiz = path.resolve(import.meta.dirname, '..'), base = path.join(raiz, '.banco-local'), bin = path.join(base, 'bin'), fotos = path.join(base, 'fotos');
const P = { pg: 54322, rest: 54331, auth: 54332, api: 54321 };
const SEGREDO = 'segredo-somente-para-desenvolvimento-local-moriah';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = role => { const c = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, iss: 'local', iat: 1760000000, exp: 2075000000 })}`; return `${c}.${createHmac('sha256', SEGREDO).update(c).digest('base64url')}`; };
const PUBLICA = jwt('anon'), SECRETA = jwt('service_role');

if (process.platform !== 'linux' || process.arch !== 'x64') { console.error('Este atalho só roda em Linux x64 ou WSL. Use um projeto Supabase ou "supabase start".'); process.exit(1); }
mkdirSync(bin, { recursive: true }); mkdirSync(fotos, { recursive: true });
const baixar = (nome, url) => { if (existsSync(path.join(bin, nome))) return; console.log(`Baixando ${nome}...`); const a = path.join(base, path.basename(url)); execFileSync('curl', ['-fsSL', url, '-o', a]); execFileSync('tar', ['xf', a, '-C', bin]); };
baixar('postgrest', 'https://github.com/PostgREST/postgrest/releases/download/v18.0/postgrest-v18.0-linux-static-x86-64.tar.xz');
baixar('auth', 'https://github.com/supabase/auth/releases/download/v2.200.0/auth-v2.200.0-x86.tar.gz');

const banco = await subirPostgres({ pasta: path.join(base, 'dados'), porta: P.pg, persistente: true });
if (banco.novo) {
  await prepararBanco(banco.url, { seed: true });
  const c = new pg.Client(banco.url); await c.connect();
  await c.query(`create role supabase_auth_admin noinherit createrole login password 'postgres'; create schema auth authorization supabase_auth_admin; alter role supabase_auth_admin set search_path = auth; grant create on database postgres to supabase_auth_admin`);
  await c.end();
}
const filhos = [];
const rodar = (cmd, args, env) => { const f = spawn(cmd, args, { cwd: bin, env: { PATH: process.env.PATH, ...env }, stdio: ['ignore', 'ignore', 'pipe'] }); f.stderr.on('data', d => process.env.VERBOSO && process.stderr.write(d)); f.on('exit', c => c && console.error(`${path.basename(cmd)} parou com código ${c}`)); filhos.push(f); };
rodar(path.join(bin, 'postgrest'), [], { PGRST_DB_URI: `postgres://authenticator:postgres@127.0.0.1:${P.pg}/postgres`, PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: SEGREDO, PGRST_SERVER_PORT: String(P.rest), PGRST_SERVER_HOST: '127.0.0.1' });
rodar(path.join(bin, 'auth'), [], {
  GOTRUE_DB_DRIVER: 'postgres', DATABASE_URL: `postgres://supabase_auth_admin:postgres@127.0.0.1:${P.pg}/postgres?sslmode=disable`, GOTRUE_DB_MIGRATIONS_PATH: path.join(bin, 'migrations'),
  GOTRUE_API_HOST: '127.0.0.1', PORT: String(P.auth), API_EXTERNAL_URL: `http://127.0.0.1:${P.api}/auth/v1`, GOTRUE_SITE_URL: 'http://localhost:3000',
  GOTRUE_JWT_SECRET: SEGREDO, GOTRUE_JWT_EXP: '3600', GOTRUE_JWT_AUD: 'authenticated', GOTRUE_JWT_ADMIN_ROLES: 'service_role', GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated', GOTRUE_DISABLE_SIGNUP: 'true', GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true', GOTRUE_MAILER_AUTOCONFIRM: 'true',
});

// Porta única, como no Supabase: /rest/v1, /auth/v1 e um mínimo de /storage/v1.
const servidor = createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/storage/v1/object')) {
    const rel = decodeURIComponent(u.pathname.replace(/^\/storage\/v1\/object\/(public\/)?/, '')), arq = path.join(fotos, rel.replaceAll('/', '__'));
    if (req.method === 'GET') { if (!existsSync(arq)) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': 'image/webp' }).end(readFileSync(arq)); return; }
    if (req.headers.authorization !== `Bearer ${SECRETA}`) { res.writeHead(403).end('{}'); return; }
    const partes = []; req.on('data', d => partes.push(d)).on('end', () => { if (req.method === 'POST') writeFileSync(arq, Buffer.concat(partes)); res.writeHead(200, { 'content-type': 'application/json' }).end(req.method === 'DELETE' ? '[]' : JSON.stringify({ Key: rel, Id: rel })); });
    return;
  }
  const m = u.pathname.match(/^\/(rest|auth)\/v1(\/.*)?$/);
  if (!m) { res.writeHead(404).end(); return; }
  const headers = { ...req.headers }; if (!headers.authorization && headers.apikey) headers.authorization = `Bearer ${headers.apikey}`;
  const p = request({ host: '127.0.0.1', port: P[m[1]], method: req.method, path: (m[2] || '/') + u.search, headers }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  p.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); }); req.pipe(p);
}).listen(P.api, '127.0.0.1');

const API = `http://127.0.0.1:${P.api}`;
for (let i = 0; i < 60; i++) { try { const [a, b] = await Promise.all([fetch(`${API}/auth/v1/health`), fetch(`${API}/rest/v1/produtos?select=id&limit=1`, { headers: { apikey: PUBLICA } })]); if (a.ok && b.ok) break; } catch {} await new Promise(r => setTimeout(r, 500)); if (i === 59) { console.error('Os serviços não responderam. Rode com VERBOSO=1.'); process.exit(1); } }
await fetch(`${API}/auth/v1/admin/users`, { method: 'POST', headers: { authorization: `Bearer ${SECRETA}`, 'content-type': 'application/json' }, body: JSON.stringify({ email: 'loja@exemplo.com', password: 'moriah-local', email_confirm: true }) });

const env = path.join(raiz, '.env.local');
if (!existsSync(env)) { writeFileSync(env, `# Criado por npm run banco:local. Chaves válidas só no seu computador.
NEXT_PUBLIC_SUPABASE_URL=${API}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${PUBLICA}
SUPABASE_SECRET_KEY=${SECRETA}
PAINEL_EMAILS=loja@exemplo.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PAGAMENTO_PROVEDOR=simulado
SEGREDO_LOJA=${SEGREDO}
CRON_SECRET=${SEGREDO}
`); console.log('Criei o .env.local.'); }
console.log(`Pronto: API ${API} | Postgres ${banco.url}\nPainel: loja@exemplo.com / moriah-local`);
let saindo = false;
const sair = async () => { if (saindo) return; saindo = true; servidor.close(); filhos.forEach(f => f.kill()); await banco.parar(); process.exit(0); };
process.on('SIGINT', sair); process.on('SIGTERM', sair);
