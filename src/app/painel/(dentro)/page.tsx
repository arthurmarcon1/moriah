import { Estoque } from '@/componentes/painel/Estoque';
import { bancoServidor, dados } from '@/lib/banco';
import { exigirPainel } from '@/lib/painel';
import { ordenar, urlFoto } from '@/lib/vitrine';
export default async function PaginaEstoque() {
  await exigirPainel(); const db = bancoServidor(), conta = { count: 'exact', head: true } as const;
  const [pr, fila, vendidos] = await Promise.all([db.from('produtos').select('id,nome,ativo,fotos(caminho,ordem),variacoes(id,tamanho,cor,estoque,reservado)').order('nome'), db.from('pedidos').select('id', conta).in('status', ['pago', 'separado']), db.from('pedidos').select('id', conta).in('status', ['pago', 'separado', 'enviado', 'entregue'])]);
  const pecas = dados(pr).map(p => ({ id: p.id, nome: p.nome, ativo: p.ativo, foto: p.fotos.length ? urlFoto([...p.fotos].sort((a, b) => a.ordem - b.ordem)[0].caminho) : null, tamanhos: [...p.variacoes].sort(ordenar).map(v => ({ id: v.id, rotulo: [v.tamanho, v.cor].filter(Boolean).join(' '), estoque: v.estoque, reservado: v.reservado })) }));
  const t = pecas.flatMap(p => p.tamanhos);
  return <><div className="nums" style={{ marginTop: 0 }}>{([[fila.count ?? 0, 'pedidos para enviar'], [vendidos.count ?? 0, 'pedidos pagos pelo site'], [t.reduce((s, x) => s + x.estoque, 0), 'peças em estoque'], [t.filter(x => x.estoque - x.reservado < 2).length, 'tamanhos para repor']] as const).map(([n, r]) => <div key={r}><b>{n}</b><span>{r}</span></div>)}</div>
    <p style={{ maxWidth: '62ch', marginBottom: 18 }}>Vendeu no balcão? Toque no menos do tamanho. Chegou peça? Toque no mais. A venda do site baixa sozinha.</p><Estoque pecas={pecas} /></>;
}
