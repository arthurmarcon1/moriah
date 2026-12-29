import { notFound } from 'next/navigation';
import { EditarPeca } from '@/componentes/painel/EditarPeca';
import { bancoServidor } from '@/lib/banco';
import { exigirPainel } from '@/lib/painel';
import { ehCodigo } from '@/lib/pedidos';
import { ordenar, urlFoto } from '@/lib/vitrine';
export default async function Editar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ foto?: string }> }) {
  await exigirPainel(); const { id } = await params; if (!ehCodigo(id)) notFound();
  const { data: p, error } = await bancoServidor().from('produtos').select('*,fotos(id,caminho,ordem),variacoes(id,tamanho,cor,estoque)').eq('id', id).maybeSingle(); if (error) throw new Error('Peça indisponível'); if (!p) notFound();
  return <><h2 style={{ marginBottom: 14 }}>{p.nome}</h2>{(await searchParams).foto && <p className="alerta" role="alert">A peça foi salva, mas uma foto não foi enviada. Tente de novo aqui.</p>}<EditarPeca key={p.id} p={{ id, slug: p.slug, nome: p.nome, categoria: p.categoria, descricao: p.descricao, preco: p.preco_centavos, ativo: p.ativo, precoExemplo: p.preco_exemplo, fotos: [...p.fotos].sort((a, b) => a.ordem - b.ordem).map(f => ({ id: f.id, src: urlFoto(f.caminho) })), tamanhos: [...p.variacoes].sort(ordenar).map(v => ({ id: v.id, rotulo: [v.tamanho, v.cor].filter(Boolean).join(' '), estoque: v.estoque })) }} /></>;
}
