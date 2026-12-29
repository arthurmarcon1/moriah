import 'server-only';
import { WebhookSignatureValidator } from 'mercadopago';
import { urlSite } from '../loja';
import type { Provedor } from './tipos';

// Checkout Pro (API de Preferências): Pix e cartão na página do Mercado Pago, então nenhum dado de cartão passa por aqui.
const API = 'https://api.mercadopago.com';
async function chamar(caminho: string, init: RequestInit = {}) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) throw new Error('MERCADOPAGO_ACCESS_TOKEN não configurado.');
  return fetch(API + caminho, { ...init, cache: 'no-store', signal: AbortSignal.timeout(12000), headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...init.headers } });
}
/** Formato que a API pede, no horário de Brasília. */
export const dataMP = (iso: string) => new Date(new Date(iso).getTime() - 3 * 3600e3).toISOString().slice(0, 23) + '-03:00';

export const mercadopago: Provedor = {
  async criarPagamento(d) {
    const volta = `${urlSite()}/pedido/${d.pedidoId}`, fim = dataMP(d.expiraEm), seguro = volta.startsWith('https://');
    const r = await chamar('/checkout/preferences', {
      method: 'POST',
      body: JSON.stringify({
        items: d.itens.map((i, n) => ({ id: `${d.numero}-${n + 1}`, title: i.titulo.slice(0, 250), quantity: 1, currency_id: 'BRL', unit_price: i.centavos / 100 })),
        payer: { name: d.cliente.nome, email: d.cliente.email },
        external_reference: d.pedidoId,
        ...(seguro && { back_urls: { success: volta, pending: volta, failure: volta }, auto_return: 'approved', notification_url: `${urlSite()}/api/pagamento/aviso` }),
        expires: true, expiration_date_to: fim, date_of_expiration: fim,
        // Boleto e lotérica levam dias; a peça fica reservada só por alguns minutos.
        payment_methods: { excluded_payment_types: [{ id: 'ticket' }, { id: 'atm' }], installments: Number(process.env.PARCELAS_MAX) || 1 },
        statement_descriptor: 'MORIAH',
      }),
    });
    if (!r.ok) throw new Error(`Mercado Pago recusou a cobrança (${r.status}).`);
    const { init_point } = await r.json() as { init_point?: string };
    if (!init_point) throw new Error('Mercado Pago não devolveu o link de pagamento.');
    return init_point;
  },
  async consultarPagamento(id) {
    if (!/^\d+$/.test(id)) return null;
    const r = await chamar(`/v1/payments/${id}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`Consulta ao Mercado Pago falhou (${r.status}).`);
    const p = await r.json() as { id: number | string; status: string; transaction_amount: number | string; currency_id: string; external_reference?: string | null };
    return { id: String(p.id), situacao: p.status, aprovado: p.status === 'approved' && p.currency_id === 'BRL', centavos: Math.round(Number(p.transaction_amount) * 100), pedidoId: p.external_reference ?? null };
  },
  async validarAviso(req) {
    const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
    if (!secret) throw new Error('MERCADOPAGO_WEBHOOK_SECRET não configurado.');
    const q = new URL(req.url).searchParams, dataId = q.get('data.id');
    try { WebhookSignatureValidator.validate({ xSignature: req.headers.get('x-signature'), xRequestId: req.headers.get('x-request-id'), dataId, secret }); }
    catch { return { valido: false }; }
    return { valido: true, pagamentoId: (q.get('type') ?? q.get('topic')) === 'payment' ? dataId : null };
  },
};
