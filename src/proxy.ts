import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
// Só renova a sessão do painel. A permissão é conferida em cada página e ação (src/lib/painel.ts).
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return res;
  const s = createServerClient(url, chave, { cookieOptions: { httpOnly: true, sameSite: 'lax', secure: process.env.VERCEL === '1' }, cookies: { getAll: () => req.cookies.getAll(), setAll: lista => { lista.forEach(c => req.cookies.set(c.name, c.value)); res = NextResponse.next({ request: req }); lista.forEach(c => res.cookies.set(c.name, c.value, c.options)); } } });
  await s.auth.getUser();
  res.headers.set('cache-control', 'private, no-store');
  return res;
}
export const config = { matcher: '/painel/:path*' };
