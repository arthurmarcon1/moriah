'use client';
import Link from 'next/link';
import { useState } from 'react';
import { recomecar, useDemo } from '@/lib/demo';
import { brl, dataHora, situacao } from '@/lib/loja';
import { PECAS } from '@/lib/vitrine';
import { AcoesPedido } from './AcoesPedido';
import { Estoque } from './Estoque';

export const Recomecar = () => <button className="txt" onClick={() => { if (confirm('Apagar os pedidos de teste e voltar o estoque ao começo?')) recomecar(); }}>Recomeçar</button>;
export function PaginaEstoque() {
  const e = useDemo(), conta = (s: string[]) => e.pedidos.filter(p => s.includes(p.status)).length, v = PECAS.flatMap(p => p.tamanhos.map(t => e.estoque[t.id]));
  const pecas = PECAS.map(p => ({ id: p.id, nome: p.nome, ativo: true, foto: p.fotos[0]?.src ?? null, tamanhos: p.tamanhos.map(t => ({ id: t.id, rotulo: t.tamanho, estoque: e.estoque[t.id].e, reservado: e.estoque[t.id].r })) })).sort((a, b) => a.nome.localeCompare(b.nome));
  return <><div className="nums" style={{ marginTop: 0 }}>{([[conta(['pago', 'separado']), 'pedidos para enviar'], [conta(['pago', 'separado', 'enviado', 'entregue']), 'pedidos pagos pelo site'], [v.reduce((s, x) => s + x.e, 0), 'peças em estoque'], [v.filter(x => x.e - x.r < 2).length, 'tamanhos para repor']] as const).map(([n, r]) => <div key={r}><b>{n}</b><span>{r}</span></div>)}</div>
    <p style={{ maxWidth: '62ch', marginBottom: 18 }}>Vendeu no balcão? Toque no menos do tamanho. Chegou peça? Toque no mais. A venda do site baixa sozinha. As quantidades são de exemplo.</p><Estoque pecas={pecas} /></>;
}
const FILTROS: Record<string, [string, string[]]> = { fazer: ['Para fazer', ['pago', 'separado']], enviados: ['Enviados', ['enviado']], entregues: ['Entregues', ['entregue']], aguardando: ['Aguardando', ['aguardando_pagamento']], outros: ['Cancelados', ['cancelado', 'expirado']] };
export function PaginaPedidos() {
  const [atual, setAtual] = useState('fazer'), l = useDemo().pedidos.filter(p => FILTROS[atual][1].includes(p.status));
  return <><div className="filtros" role="group" aria-label="Situação">{Object.entries(FILTROS).map(([k, [n]]) => <button key={k} onClick={() => setAtual(k)} aria-pressed={k === atual} className={`bt ${k === atual ? '' : 'linha'}`} style={{ flex: 'none', padding: '0 16px' }}>{n}</button>)}</div>
    <div style={{ maxWidth: 720 }}>{l.map(p => <article className="ped" key={p.id}><div><span>{p.numero}, {p.cliente.nome}</span><span>{brl(p.total)}</span></div>
      <p><span className={`tag ${p.status === 'pago' ? 'on' : ''}`}>{situacao(p.status, p.entrega)}</span> <span className="nota">{dataHora(p.criado)}</span></p>
      <ul style={{ paddingLeft: 18, margin: '8px 0' }}>{p.linhas.map(i => <li key={i.nome}>{i.qtd > 1 && `${i.qtd} x `}{i.nome}</li>)}</ul>
      <p>{p.entregaNome}{p.endereco && `: ${p.endereco.rua}, ${p.endereco.numero}, ${p.endereco.bairro}, ${p.endereco.cidade}/${p.endereco.uf}`}</p><p>{p.cliente.telefone}, {p.cliente.email}</p>
      {['pago', 'separado', 'enviado', 'entregue'].includes(p.status) && <AcoesPedido id={p.id} status={p.status} numero={p.numero} retirada={p.entrega === 'retirada'} />}</article>)}
      {!l.length && <p>Nenhum pedido aqui. <Link href="/#pecas">Faça uma compra na loja</Link> e ela aparece nesta tela.</p>}</div></>;
}
const MOTIVO: Record<string, string> = { venda_site: 'Venda no site', venda_balcao: 'Venda no balcão', reposicao: 'Reposição', ajuste: 'Correção', devolucao: 'Devolução' };
const NOMES = new Map(PECAS.flatMap(p => p.tamanhos.map(t => [t.id, `${p.nome} ${t.tamanho}`] as const)));
export function PaginaMovimentos() {
  const l = useDemo().movimentos;
  return <ul className="baixa" style={{ maxWidth: 720 }}>{l.map(m => <li key={m.id}><span>{NOMES.get(m.variacao)}<br /><span className="nota">{MOTIVO[m.motivo]}{m.pedido ? `, pedido ${m.pedido}` : ''}, {dataHora(m.quando)}</span></span><b>{m.delta > 0 ? '+' : '−'}{Math.abs(m.delta)}</b></li>)}{!l.length && <li>Nada aconteceu ainda.</li>}</ul>;
}
