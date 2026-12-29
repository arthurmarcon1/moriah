import { after } from 'next/server';
import { enviarAvisos } from '@/lib/avisos';
import { provedor } from '@/lib/pagamento';
import { processarPagamento } from '@/lib/pedidos';

export async function POST(req: Request) {
  try {
    const aviso = await provedor().validarAviso(req);
    if (!aviso.valido) return Response.json({ erro: 'assinatura' }, { status: 401 });
    if (!aviso.pagamentoId) return Response.json({ ok: true });
    const resultado = await processarPagamento(aviso.pagamentoId);
    after(() => enviarAvisos().catch(e => console.error('Falha na fila de avisos', e instanceof Error ? e.message : e)));
    console.log('Aviso de pagamento', { pagamento: aviso.pagamentoId, resultado });
    return Response.json({ ok: true });
  } catch (e) {
    // Resposta de erro faz o provedor tentar de novo mais tarde.
    console.error('Falha no aviso de pagamento', e instanceof Error ? e.message : e);
    return Response.json({ erro: 'tente de novo' }, { status: 500 });
  }
}
