import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conferir, esquemaSacola } from '@/lib/sacola';
import { esquemaCliente, esquemaEndereco } from '@/lib/cliente';
import { dataMP, mercadopago } from '@/lib/pagamento/mercadopago';
import { paraCentavos } from '@/componentes/painel/fotos';
import { montarEmail } from '@/lib/avisos';
import type { Kit, Peca } from '@/lib/vitrine';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const peca = (n: number, livre: number, preco = 5000): Peca => ({ id: id(n), slug: `p${n}`, nome: `Peça ${n}`, categoria: 'Blusas', descricao: '', preco, fotos: [], tamanhos: [{ id: id(n + 100), tamanho: 'M', cor: '', livre }] });
const saia = peca(1, 2), blusa = peca(2, 2), kit: Kit = { id: id(900), nome: 'Kit', preco: 9990, grupos: [{ grupo: 1, pecas: [saia] }, { grupo: 2, pecas: [blusa] }] };
describe('sacola', () => {
  it('soma kit com peça avulsa e nunca passa do estoque', () => {
    const c = conferir([{ v: id(102), q: 1 }, { k: id(900), vs: [id(101), id(102)], q: 2 }], [saia, blusa], [kit]);
    expect(c.linhas.map(l => l.item.q)).toEqual([1, 1]); expect(c.subtotal).toBe(5000 + 9990); expect(c.avisos).toHaveLength(1); expect(c.linhas.every(l => !l.podeMais)).toBe(true);
  });
  it('junta repetidos e retira o que não existe mais', () => {
    const c = conferir([{ v: id(101), q: 1 }, { v: id(101), q: 1 }, { v: id(777), q: 1 }], [saia], []);
    expect(c.itens).toEqual([{ v: id(101), q: 2 }]); expect(c.avisos).toHaveLength(1);
  });
  it('recusa kit com peça errada e quantidade inválida', () => {
    expect(conferir([{ k: id(900), vs: [id(102), id(101)], q: 1 }], [saia, blusa], [kit]).linhas).toHaveLength(0);
    for (const q of [0, -1, 1.5, 21]) expect(esquemaSacola.safeParse([{ v: id(1), q }]).success).toBe(false);
    expect(esquemaSacola.safeParse([{ v: id(1), q: 1, preco: 1 }]).success).toBe(false);
  });
});
describe('formulários', () => {
  it('valida e limpa os dados', () => {
    expect(esquemaCliente.parse({ nome: ' Ana Lima ', email: 'ANA@x.com', telefone: '(55) 99999-0000' })).toEqual({ nome: 'Ana Lima', email: 'ana@x.com', telefone: '55999990000' });
    expect(esquemaCliente.safeParse({ nome: 'A', email: 'x', telefone: '1' }).success).toBe(false);
    expect(esquemaEndereco.safeParse({ cep: '97010-000', rua: 'Rua A', numero: '1', bairro: 'Centro', cidade: 'Santa Maria', uf: 'rs' }).success).toBe(true);
  });
  it('entende preços como a dona da loja escreve', () => { expect(['89,90', '89.90', 'R$ 1.189,90', '1.200', '50', 'abc'].map(paraCentavos)).toEqual([8990, 8990, 118990, 120000, 5000, 0]); });
});
describe('Mercado Pago', () => {
  beforeEach(() => { vi.stubEnv('MERCADOPAGO_ACCESS_TOKEN', 'TEST'); vi.stubEnv('MERCADOPAGO_WEBHOOK_SECRET', 'segredo'); vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://loja.test'); });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  const aviso = (dataId: string, chave: string, tipo = 'payment') => new Request(`https://loja.test/x?data.id=${dataId}&type=${tipo}`, { method: 'POST', headers: { 'x-request-id': 'req-1', 'x-signature': `ts=1742505638,v1=${createHmac('sha256', chave).update(`id:${dataId};request-id:req-1;ts:1742505638;`).digest('hex')}` } });
  it('aceita só aviso assinado com a nossa chave', async () => {
    expect(await mercadopago.validarAviso(aviso('123', 'segredo'))).toEqual({ valido: true, pagamentoId: '123' });
    expect(await mercadopago.validarAviso(aviso('123', 'outra'))).toEqual({ valido: false });
    expect(await mercadopago.validarAviso(new Request('https://loja.test/x?data.id=1&type=payment'))).toEqual({ valido: false });
    expect(await mercadopago.validarAviso(aviso('9', 'segredo', 'merchant_order'))).toEqual({ valido: true, pagamentoId: null });
  });
  it('cria a cobrança com prazo igual ao da reserva e sem boleto', async () => {
    const f = vi.fn(async (...args: [string, RequestInit]) => args && Response.json({ init_point: 'https://mp/pagar' })); vi.stubGlobal('fetch', f);
    expect(await mercadopago.criarPagamento({ pedidoId: id(5), numero: 1001, itens: [{ titulo: 'Peça', centavos: 7990 }], cliente: { nome: 'Ana', email: 'a@x.com' }, expiraEm: '2026-12-28T23:30:00Z' })).toBe('https://mp/pagar');
    const b = JSON.parse(String(f.mock.calls[0][1].body));
    expect(b).toMatchObject({ external_reference: id(5), expiration_date_to: '2026-12-28T20:30:00.000-03:00', date_of_expiration: dataMP('2026-12-28T23:30:00Z'), notification_url: 'https://loja.test/api/pagamento/aviso', payment_methods: { installments: 1, excluded_payment_types: [{ id: 'ticket' }, { id: 'atm' }] } });
    expect(b.items[0].unit_price).toBe(79.9);
  });
  it('consulta o pagamento e converte o valor sem erro de centavo', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ id: 7, status: 'approved', transaction_amount: 129.9, currency_id: 'BRL', external_reference: id(5) }));
    expect(await mercadopago.consultarPagamento('7')).toEqual({ id: '7', aprovado: true, situacao: 'approved', centavos: 12990, pedidoId: id(5) });
    expect(await mercadopago.consultarPagamento('../x')).toBeNull();
  });
});
it('e-mail escapa o que a cliente digitou', () => {
  const m = montarEmail('venda_nova', { id: id(1), numero: 1001, cliente_nome: '<img src=x>', cliente_email: 'a@x.com', cliente_telefone: null, entrega_id: 'retirada', endereco: null, total_centavos: 100, entregas: { nome: 'Retirar' }, pedido_itens: [] }, '');
  expect(m.html).not.toContain('<img'); expect(m.assunto).toContain('1001');
});
