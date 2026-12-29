import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './tipos-banco';

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const publica = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secreta = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
export const temBanco = () => Boolean(url() && publica());
export function chavesPublicas() {
  const u = url(), k = publica();
  if (!u || !k) throw new Error('Supabase não configurado. Veja .env.example.');
  return { url: u, chave: k };
}
const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };
/** Chave pública: enxerga só o que a RLS libera na vitrine. */
export const bancoPublico = () => { const { url, chave } = chavesPublicas(); return createClient<Database>(url, chave, opcoes); };
/** Chave secreta: ignora a RLS. Use só depois de validar a entrada ou a permissão. */
export function bancoServidor() {
  const u = url(), k = secreta();
  if (!u || !k) throw new Error('Chave secreta do Supabase não configurada. Veja .env.example.');
  return createClient<Database>(u, k, opcoes);
}
export class ErroBanco extends Error { constructor(m: string, public codigo?: string) { super(m); } }

/** Repete quando o banco desfaz a transação por conflito passageiro (40P01, 40001). Nada fica pela metade, então repetir é seguro. */
export async function comNovaTentativa<T>(f: () => PromiseLike<{ data: T | null; error: { message: string; code?: string } | null }>): Promise<T> {
  for (let n = 0; ; n++) {
    const { data, error } = await f();
    if (!error) return data as T;
    if (!['40P01', '40001'].includes(error.code ?? '') || n >= 5) throw new ErroBanco(error.message, error.code);
    await new Promise(r => setTimeout(r, 40 * (n + 1) + Math.random() * 60));
  }
}
/** Lê o resultado ou lança erro, para nenhuma falha do banco passar calada. */
export function dados<T>(r: { data: T; error: { message: string; code?: string } | null }): NonNullable<T> {
  if (r.error) throw new ErroBanco(r.error.message, r.error.code);
  return r.data as NonNullable<T>;
}
