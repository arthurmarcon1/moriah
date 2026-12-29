import { bancoServidor, dados } from '@/lib/banco';
import { dataHora } from '@/lib/loja';
import { exigirPainel } from '@/lib/painel';
const MOTIVO: Record<string, string> = { venda_site: 'Venda no site', venda_balcao: 'Venda no balcão', reposicao: 'Reposição', ajuste: 'Correção', devolucao: 'Devolução' };
export default async function Movimentos() {
  await exigirPainel(); const l = dados(await bancoServidor().from('movimentos_estoque').select('id,delta,motivo,criado_em,variacoes(tamanho,cor,produtos(nome)),pedidos(numero)').order('id', { ascending: false }).limit(200));
  return <ul className="baixa" style={{ maxWidth: 720 }}>{l.map(m => <li key={m.id}><span>{[m.variacoes?.produtos?.nome, m.variacoes?.tamanho, m.variacoes?.cor].filter(Boolean).join(' ')}<br /><span className="nota">{MOTIVO[m.motivo]}{m.pedidos ? `, pedido ${m.pedidos.numero}` : ''}, {dataHora(m.criado_em)}</span></span><b>{m.delta > 0 ? '+' : '−'}{Math.abs(m.delta)}</b></li>)}{!l.length && <li>Nada aconteceu ainda.</li>}</ul>;
}
