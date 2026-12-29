// Sobe um Postgres 17 embutido (sem Docker) para testes e desenvolvimento.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
export const portaLivre = () => new Promise((ok, erro) => { const s = createServer(); s.on('error', erro); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });

export async function subirPostgres({ pasta, porta, persistente = false }) {
  // O npm pode bloquear o postinstall do pacote; ele só recria atalhos das bibliotecas.
  try {
    const req = createRequire(createRequire(import.meta.url).resolve('embedded-postgres'));
    const base = path.dirname(path.dirname(req.resolve(`@embedded-postgres/${process.platform}-${process.arch}`)));
    execFileSync(process.execPath, [path.join(base, 'scripts/hydrate-symlinks.js')], { cwd: base });
  } catch {}
  const novo = !existsSync(path.join(pasta, 'PG_VERSION'));
  const db = new EmbeddedPostgres({ databaseDir: pasta, port: porta, user: 'postgres', password: 'postgres', persistent: persistente, onLog: () => {}, onError: () => {}, initdbFlags: ['--encoding=UTF8', '--locale=C'], postgresFlags: ['-c', 'listen_addresses=127.0.0.1'] });
  if (novo) await db.initialise();
  await db.start();
  const url = `postgres://postgres:postgres@127.0.0.1:${porta}/postgres`;
  return { url, novo, parar: () => db.stop() };
}

// Papéis que o Supabase já traz prontos.
const PAPEIS = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role authenticator noinherit login password 'postgres'; grant anon, authenticated, service_role to authenticator;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`;

export async function prepararBanco(url, { seed = false } = {}) {
  const c = new pg.Client(url); await c.connect();
  await c.query(PAPEIS);
  const dir = path.join(raiz, 'supabase/migrations');
  for (const f of readdirSync(dir).sort()) await c.query(readFileSync(path.join(dir, f), 'utf8'));
  if (seed) await c.query(readFileSync(path.join(raiz, 'supabase/seed.sql'), 'utf8'));
  await c.end();
}
