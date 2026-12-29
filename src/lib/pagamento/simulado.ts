import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { bancoServidor } from '../banco';
import { urlSite } from '../loja';
import type { Provedor } from './tipos';

// Provedor de mentira para testar o fluxo inteiro sem credenciais. Bloqueado na produção da Vercel (ver index.ts).
export const assinar = (t: string) => { const s = process.env.SEGREDO_LOJA; if (!s) throw new Error('SEGREDO_LOJA não configurado.'); return createHmac('sha256', s).update(`simulado:${t}`).digest('hex'); };
export const simulado: Provedor = {
  async criarPagamento(d) { return `${urlSite()}/pagamento-simulado/${d.pedidoId}`; },
  async consultarPagamento(id) {
    const pedidoId = id.replace(/^simulado-/, '');
    const { data } = await bancoServidor().from('pedidos').select('total_centavos').eq('id', pedidoId).maybeSingle();
    return data ? { id, aprovado: true, situacao: 'approved', centavos: data.total_centavos, pedidoId } : null;
  },
  async validarAviso(req) {
    const id = new URL(req.url).searchParams.get('data.id') ?? '', a = Buffer.from(req.headers.get('x-signature') ?? ''), b = Buffer.from(assinar(id));
    return a.length === b.length && timingSafeEqual(a, b) ? { valido: true, pagamentoId: id } : { valido: false };
  },
};
