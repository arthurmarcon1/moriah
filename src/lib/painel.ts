import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { chavesPublicas } from './banco';

export async function sessaoPainel() {
  const jar = await cookies(), { url, chave } = chavesPublicas();
  return createServerClient(url, chave, { cookieOptions: { httpOnly: true, sameSite: 'lax', secure: process.env.VERCEL === '1' }, cookies: {
    getAll: () => jar.getAll(),
    // Em página o Next não deixa gravar cookie; quem renova a sessão é o proxy.ts.
    setAll: lista => { try { lista.forEach(c => jar.set(c.name, c.value, c.options)); } catch {} },
  } });
}
export const autorizado = (email?: string | null) => !!email && (process.env.PAINEL_EMAILS ?? '').toLowerCase().split(',').map(e => e.trim()).filter(Boolean).includes(email.toLowerCase());
/** Pergunta ao Supabase quem é a pessoa. Ler o cookie sozinho não basta. */
export const usuarioPainel = cache(async () => { const { data } = await (await sessaoPainel()).auth.getUser(); return data.user?.email_confirmed_at && autorizado(data.user.email) ? data.user : null; });
/** Chame no começo de toda página e ação do painel. */
export async function exigirPainel() { const u = await usuarioPainel(); if (!u) redirect('/painel/entrar'); return u; }
