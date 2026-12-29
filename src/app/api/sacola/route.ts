import { conferir, esquemaSacola } from '@/lib/sacola';
import { entregas, kitsAgora, pecasAgora } from '@/lib/vitrine';

export async function POST(req: Request) {
  const corpo = esquemaSacola.safeParse((await req.json().catch(() => null))?.itens);
  if (!corpo.success) return Response.json({ erro: 'Sacola inválida.' }, { status: 400 });
  try {
    const [pecas, opcoes] = await Promise.all([pecasAgora(), entregas()]);
    return Response.json({ ...conferir(corpo.data, pecas, await kitsAgora(pecas)), entregas: opcoes });
  } catch (e) {
    console.error('Falha ao conferir sacola', e instanceof Error ? e.message : e);
    return Response.json({ erro: 'Não conseguimos conferir a sacola agora. Tente de novo.' }, { status: 503 });
  }
}
