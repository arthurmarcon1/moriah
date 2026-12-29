import 'server-only';
import { createHmac } from 'node:crypto';
import { ErroBanco, bancoServidor, comNovaTentativa, dados } from './banco';
import { registrarAviso } from './avisos';
import { MINUTOS_RESERVA } from './loja';
import { provedor } from './pagamento';
import { renovarVitrine } from './vitrine';
import type { Endereco } from './cliente';
import type { Item } from './sacola';

export async function dentroDoLimite(req: Request, acao: string, max: number, minutos: number) {
  const segredo = process.env.SEGREDO_LOJA; if (!segredo) throw new Error('SEGREDO_LOJA não configurado.');
  const ip = (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  const p_chave = createHmac('sha256', segredo).update(`${acao}:${ip}`).digest('hex');
  return comNovaTentativa(() => bancoServidor().rpc('registrar_tentativa', { p_chave, p_max: max, p_minutos: minutos }));
}

export async function liberarExpirados() {
  const n = await comNovaTentativa(() => bancoServidor().rpc('liberar_expirados'));
  if (n) renovarVitrine();
  return n;
}

export async function criarPedido(itens: Item[], cliente: { nome: string; email: string; telefone: string }, entrega: string, endereco: Endereco | null) {
  await liberarExpirados();
  const [p] = await comNovaTentativa(() => bancoServidor().rpc('criar_pedido_em_ordem', {
    p_itens: itens.flatMap(i => 'v' in i ? [{ variacao_id: i.v, qtd: i.q }] : []),
    p_kits: itens.flatMap(i => 'k' in i ? [{ kit_id: i.k, variacoes: i.vs, qtd: i.q }] : []),
    p_cliente: cliente, p_entrega: entrega, p_endereco: endereco, p_minutos: MINUTOS_RESERVA,
  }));
  renovarVitrine();
  return p.pedido_id;
}

/** Devolve o link de pagamento do pedido, criando se ainda não existir. null = o prazo acabou. */
export async function linkPagamento(pedidoId: string): Promise<string | null> {
  const db = bancoServidor();
  const p = dados(await db.from('pedidos').select('id,numero,status,expira_em,cliente_nome,cliente_email,frete_centavos,pagamento_link,entregas(nome),pedido_itens(descricao,qtd,valor_centavos,kit_id,kits(nome))').eq('id', pedidoId).single());
  if (p.status !== 'aguardando_pagamento' || new Date(p.expira_em) <= new Date()) return null;
  if (p.pagamento_link) return p.pagamento_link;
  const itens = p.pedido_itens.filter(i => i.valor_centavos > 0).map(i => ({ titulo: `${i.qtd} x ${i.kits?.nome ?? i.descricao}`, centavos: i.valor_centavos }));
  if (p.frete_centavos) itens.push({ titulo: p.entregas?.nome ?? 'Entrega', centavos: p.frete_centavos });
  const link = await provedor().criarPagamento({ pedidoId, numero: p.numero, itens, cliente: { nome: p.cliente_nome, email: p.cliente_email }, expiraEm: p.expira_em });
  dados(await db.from('pedidos').update({ pagamento_link: link }).eq('id', pedidoId).select('id'));
  return link;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const ehCodigo = (t: string) => UUID.test(t);

/** Única porta de confirmação. Consulta o provedor e pode rodar várias vezes com o mesmo resultado. */
export async function processarPagamento(pagamentoId: string): Promise<string> {
  const pg = await provedor().consultarPagamento(pagamentoId);
  if (!pg?.pedidoId || !ehCodigo(pg.pedidoId)) return 'sem_pedido';
  if (!pg.aprovado) return pg.situacao;
  const pedido = pg.pedidoId;
  let status: string;
  try { status = await comNovaTentativa(() => bancoServidor().rpc('confirmar_pagamento', { p_pedido: pedido, p_pagamento: pg.id, p_valor: pg.centavos })); }
  catch (e) {
    if (!(e instanceof ErroBanco)) throw e;
    if (e.message.includes('PEDIDO_NAO_ENCONTRADO')) return 'sem_pedido';
    if (e.message.includes('VALOR_DIVERGENTE')) { await registrarAviso(pedido, 'valor_divergente', `Pagamento ${pg.id}`); return 'valor_divergente'; }
    throw e;
  }
  const { pagamento_id } = dados(await bancoServidor().from('pedidos').select('pagamento_id').eq('id', pedido).single());
  if (pagamento_id !== pg.id) { await registrarAviso(pedido, 'pagamento_duplicado', `Segundo pagamento: ${pg.id}`); return 'duplicado'; }
  if (status === 'pago_sem_estoque') await registrarAviso(pedido, 'sem_estoque', `Pagamento ${pg.id}`);
  else if (status !== 'cancelado') { await registrarAviso(pedido, 'confirmacao'); await registrarAviso(pedido, 'venda_nova'); }
  renovarVitrine();
  return status;
}
