import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Acompanhar } from '@/componentes/Acompanhar';
import { Laco } from '@/componentes/Laco';
import { bancoServidor } from '@/lib/banco';
import { LOJA, brl, dataHora, situacao } from '@/lib/loja';
import { ehCodigo, linkPagamento } from '@/lib/pedidos';

export const metadata: Metadata = { title: 'Seu pedido', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default async function PaginaPedido({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { id } = await params; if (!ehCodigo(id)) notFound();
  // Só o necessário: e-mail, telefone e endereço não saem nesta página.
  const { data: p, error } = await bancoServidor().from('pedidos').select('numero,status,entrega_id,cliente_nome,frete_centavos,total_centavos,expira_em,entregas(nome),pedido_itens(id,descricao,qtd,valor_centavos,kit_id)').eq('id', id).maybeSingle();
  if (error) throw new Error('Pedido indisponível'); if (!p) notFound();
  const nome = p.cliente_nome.split(' ')[0], noPrazo = new Date(p.expira_em) > new Date(), espera = p.status === 'aguardando_pagamento', pago = ['pago', 'separado', 'enviado', 'entregue'].includes(p.status);
  async function pagar() { 'use server'; const link = await linkPagamento(id).catch(() => null); redirect(link ?? `/pedido/${id}?erro=1`); }
  return <section className="faixa"><div className="pedido">{pago && <Laco className="festa" />}
    <h1>Pedido {p.numero} <i>{pago ? 'confirmado' : espera && noPrazo ? 'reservado' : 'não concluído'}</i></h1>
    {pago && <p>{nome}, seu pagamento foi confirmado. Situação: <b>{situacao(p.status, p.entrega_id)}</b>.</p>}
    {espera && noPrazo && <>{(await searchParams).erro && <p className="alerta" role="alert">O meio de pagamento não respondeu. Tente de novo em instantes.</p>}<p>{nome}, suas peças estão reservadas até {dataHora(p.expira_em)}.</p><form action={pagar} style={{ margin: '18px 0' }}><button className="bt">Pagar agora</button></form></>}
    {espera && !noPrazo && <p>O prazo do pagamento terminou. Se você já pagou, a confirmação aparece aqui em instantes.</p>}
    {p.status === 'expirado' && <p>O prazo do pagamento terminou e as peças voltaram para a vitrine. Nada foi cobrado. <Link href="/#pecas">Ver as peças</Link></p>}
    {p.status === 'cancelado' && <p>Este pedido foi cancelado. Fale com a loja se tiver dúvida.</p>}
    {p.status === 'pago_sem_estoque' && <p className="alerta">Recebemos seu pagamento depois do prazo e a peça já tinha saído. A loja vai devolver o valor ou combinar uma troca com você.</p>}
    {espera && <Acompanhar id={id} status={p.status} />}
    <ul className="baixa">{p.pedido_itens.map(i => <li key={i.id}><span>{i.qtd > 1 && `${i.qtd} x `}{i.descricao}</span><b>{i.valor_centavos ? brl(i.valor_centavos) : 'no kit'}</b></li>)}<li><span>{p.entregas?.nome}</span><b>{p.frete_centavos ? brl(p.frete_centavos) : 'Grátis'}</b></li><li><b>Total</b><b>{brl(p.total_centavos)}</b></li></ul>
    <p className="nota" style={{ marginTop: 18 }}>Guarde este link para acompanhar o pedido. Dúvidas? <a href={LOJA.whatsapp}>Fale no WhatsApp</a>.</p>
  </div></section>;
}
