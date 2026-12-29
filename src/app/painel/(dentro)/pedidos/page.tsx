import Link from 'next/link';
import { AcoesPedido } from '@/componentes/painel/AcoesPedido';
import { linhaEndereco } from '@/lib/avisos';
import { bancoServidor, dados } from '@/lib/banco';
import type { Endereco } from '@/lib/cliente';
import { brl, dataHora, situacao } from '@/lib/loja';
import { exigirPainel } from '@/lib/painel';
const FILTROS: Record<string, [string, string[]]> = { fazer: ['Para fazer', ['pago', 'separado', 'pago_sem_estoque']], enviados: ['Enviados', ['enviado']], entregues: ['Entregues', ['entregue']], aguardando: ['Aguardando', ['aguardando_pagamento']], outros: ['Cancelados', ['cancelado', 'expirado']] };
export default async function Pedidos({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  await exigirPainel(); const { ver = 'fazer' } = await searchParams, atual = Object.hasOwn(FILTROS, ver) ? ver : 'fazer';
  const l = dados(await bancoServidor().from('pedidos').select('id,numero,status,cliente_nome,cliente_email,cliente_telefone,entrega_id,endereco,total_centavos,criado_em,entregas(nome),pedido_itens(id,descricao,qtd),avisos(tipo,erro,enviado_em)').in('status', FILTROS[atual][1]).order('criado_em', { ascending: false }).limit(100));
  return <><nav className="filtros" aria-label="Situação">{Object.entries(FILTROS).map(([k, [n]]) => <Link key={k} href={`/painel/pedidos?ver=${k}`} aria-current={k === atual ? 'page' : undefined} className={`bt ${k === atual ? '' : 'linha'}`} style={{ flex: 'none', padding: '0 16px' }}>{n}</Link>)}</nav>
    <div style={{ maxWidth: 720 }}>{l.map(p => <article className="ped" key={p.id}><div><span>{p.numero}, {p.cliente_nome}</span><span>{brl(p.total_centavos)}</span></div>
      <p><span className={`tag ${p.status === 'pago' ? 'on' : p.status === 'pago_sem_estoque' ? 'ex' : ''}`}>{situacao(p.status, p.entrega_id)}</span> <span className="nota">{dataHora(p.criado_em)}</span></p>
      {p.status === 'pago_sem_estoque' && <p className="alerta" style={{ marginTop: 10 }}>Pagou depois do prazo e a peça já tinha saído. Devolva o dinheiro ou combine uma troca.</p>}
      {p.avisos.filter(a => a.tipo === 'pagamento_duplicado' || a.tipo === 'valor_divergente').map(a => <p className="alerta" key={a.tipo} style={{ marginTop: 10 }}>{a.tipo === 'pagamento_duplicado' ? 'Chegou um segundo pagamento deste pedido. Devolva o valor a mais.' : 'O valor pago é menor que o total. Confira no meio de pagamento.'}</p>)}
      <ul style={{ paddingLeft: 18, margin: '8px 0' }}>{p.pedido_itens.map(i => <li key={i.id}>{i.qtd > 1 && `${i.qtd} x `}{i.descricao}</li>)}</ul>
      <p>{p.entregas?.nome}{p.endereco ? `: ${linhaEndereco(p.endereco as Endereco)}` : ''}</p><p>{p.cliente_telefone && <a href={`https://wa.me/55${p.cliente_telefone}`}>WhatsApp {p.cliente_telefone}</a>}, {p.cliente_email}</p>
      {['pago', 'separado', 'enviado', 'entregue', 'pago_sem_estoque'].includes(p.status) && <AcoesPedido id={p.id} status={p.status} numero={p.numero} retirada={p.entrega_id === 'retirada'} />}</article>)}
      {!l.length && <p>Nenhum pedido aqui.</p>}</div></>;
}
