import { createHash, timingSafeEqual } from 'node:crypto';
import { enviarAvisos } from '@/lib/avisos';
import { liberarExpirados } from '@/lib/pedidos';
const resumo = (t: string) => createHash('sha256').update(t).digest();
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || !timingSafeEqual(resumo(req.headers.get('authorization') ?? ''), resumo(`Bearer ${segredo}`))) return new Response(null, { status: 401 });
  const liberados = await liberarExpirados();
  return Response.json({ liberados, avisos: await enviarAvisos() });
}
