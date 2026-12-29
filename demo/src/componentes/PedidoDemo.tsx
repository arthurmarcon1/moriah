'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { pagar, useDemo, useNoNavegador } from '@/lib/demo';
import { LOJA, brl, dataHora, situacao } from '@/lib/loja';
import { Laco } from './Laco';

function usePedido() { const id = useSearchParams().get('id'), e = useDemo(), pronto = useNoNavegador(); return { pronto, p: e.pedidos.find(x => x.id === id) }; }
const Falta = () => <div className="pedido"><h1>Pedido <i>não encontrado</i></h1><p style={{ marginBottom: 24 }}>Na demonstração, o pedido só existe no navegador em que a compra foi feita.</p><Link className="bt" href="/#pecas">Ver as peças</Link></div>;

export function Pagamento() {
  const { p, pronto } = usePedido(), router = useRouter(); if (!pronto) return null; if (!p) return <Falta />;
  return <div className="pedido"><h1>Pagamento <i>de demonstração</i></h1><p>Na loja pronta, aqui abre a página do meio de pagamento, com Pix e cartão.</p><div className="pix">{brl(p.total)}<br />Nenhum valor é cobrado</div>
    <button className="bt cheio" onClick={() => { pagar(p.id); router.push(`/pedido?id=${p.id}`); }}>Simular pagamento aprovado</button></div>;
}
export function VerPedido() {
  const { p, pronto } = usePedido(); if (!pronto) return null; if (!p) return <Falta />;
  const nome = p.cliente.nome.split(' ')[0], pago = ['pago', 'separado', 'enviado', 'entregue'].includes(p.status), espera = p.status === 'aguardando_pagamento';
  return <div className="pedido">{pago && <Laco className="festa" />}<h1>Pedido {p.numero} <i>{pago ? 'confirmado' : espera ? 'reservado' : 'não concluído'}</i></h1>
    {pago && <p>{nome}, seu pagamento foi confirmado. Situação: <b>{situacao(p.status, p.entrega)}</b>.</p>}
    {espera && <><p>{nome}, suas peças estão reservadas até {dataHora(p.expira)}.</p><Link className="bt" style={{ margin: '18px 0' }} href={`/pagamento-simulado?id=${p.id}`}>Pagar agora</Link></>}
    {p.status === 'expirado' && <p>O prazo do pagamento terminou e as peças voltaram para a vitrine. Nada foi cobrado.</p>}
    {p.status === 'cancelado' && <p>Este pedido foi cancelado.</p>}
    <ul className="baixa">{p.linhas.map(l => <li key={l.nome}><span>{l.qtd > 1 && `${l.qtd} x `}{l.nome}</span><b>{brl(l.valor)}</b></li>)}<li><span>{p.entregaNome}</span><b>{p.frete ? brl(p.frete) : 'Grátis'}</b></li><li><b>Total</b><b>{brl(p.total)}</b></li></ul>
    {pago && <p style={{ margin: '22px 0' }}><Link className="bt linha" href="/painel">Ver o estoque baixado no painel</Link></p>}
    <p className="nota" style={{ marginTop: 18 }}>Dúvidas? <a href={LOJA.whatsapp}>Fale no WhatsApp</a>.</p></div>;
}
