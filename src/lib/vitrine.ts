import 'server-only';
import { revalidateTag, unstable_cache } from 'next/cache';
import { bancoPublico, dados } from './banco';
import { chavesPublicas } from './banco';

export type Tamanho = { id: string; tamanho: string; cor: string; livre: number };
export type Foto = { src: string; alt: string; l: number; a: number };
export type Peca = { id: string; slug: string; nome: string; categoria: string; descricao: string; preco: number; fotos: Foto[]; tamanhos: Tamanho[] };
export type Kit = { id: string; nome: string; preco: number; grupos: { grupo: number; pecas: Peca[] }[] };
export type Entrega = { id: string; nome: string; preco: number };

const ORDEM = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'EG', 'Único'];
export const ordenar = (a: { tamanho: string; cor?: string }, b: { tamanho: string; cor?: string }) => {
  const p = (t: string) => { const i = ORDEM.indexOf(t); return i >= 0 ? i : 100 + (parseInt(t) || 0); };
  return p(a.tamanho) - p(b.tamanho) || a.tamanho.localeCompare(b.tamanho) || (a.cor ?? '').localeCompare(b.cor ?? '');
};
/** Caminho do seed começa com "/"; o resto fica no bucket "pecas". */
export const urlFoto = (caminho: string) => caminho.startsWith('/') ? caminho : `${chavesPublicas().url}/storage/v1/object/public/pecas/${caminho}`;

const CAMPOS = 'id,slug,nome,categoria,descricao,preco_centavos,fotos(caminho,alt,ordem,largura,altura),variacoes(id,tamanho,cor,estoque,reservado)' as const;
type Linha = { id: string; slug: string; nome: string; categoria: string; descricao: string; preco_centavos: number; fotos: { caminho: string; alt: string; ordem: number; largura: number | null; altura: number | null }[]; variacoes: { id: string; tamanho: string; cor: string; estoque: number; reservado: number }[] };
const paraPeca = (p: Linha): Peca => ({
  id: p.id, slug: p.slug, nome: p.nome, categoria: p.categoria, descricao: p.descricao, preco: p.preco_centavos,
  fotos: [...p.fotos].sort((a, b) => a.ordem - b.ordem).map(f => ({ src: urlFoto(f.caminho), alt: f.alt || p.nome, l: f.largura ?? 4, a: f.altura ?? 5 })),
  tamanhos: [...p.variacoes].sort(ordenar).map(v => ({ id: v.id, tamanho: v.tamanho, cor: v.cor, livre: v.estoque - v.reservado })),
});

export async function pecasAgora(): Promise<Peca[]> {
  return dados(await bancoPublico().from('produtos').select(CAMPOS).eq('ativo', true).order('criado_em', { ascending: false })).map(paraPeca);
}
export async function pecaAgora(slug: string): Promise<Peca | null> {
  const { data, error } = await bancoPublico().from('produtos').select(CAMPOS).eq('ativo', true).eq('slug', slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? paraPeca(data) : null;
}
export async function kitsAgora(pecas: Peca[]): Promise<Kit[]> {
  const kits = dados(await bancoPublico().from('kits').select('id,nome,preco_centavos,kit_opcoes(grupo,produto_id)').eq('ativo', true));
  return kits.map(k => ({
    id: k.id, nome: k.nome, preco: k.preco_centavos,
    grupos: [...new Set(k.kit_opcoes.map(o => o.grupo))].sort((a, b) => a - b).map(grupo => ({ grupo, pecas: k.kit_opcoes.filter(o => o.grupo === grupo).flatMap(o => pecas.find(p => p.id === o.produto_id) ?? []) })),
  }));
}
/** Vitrine guardada por 30 segundos. Venda, reserva e ajuste no painel renovam na hora. */
export const vitrine = unstable_cache(async () => { const pecas = await pecasAgora(); return { pecas, kits: await kitsAgora(pecas) }; }, ['vitrine-3'], { tags: ['vitrine'], revalidate: 30 });
export const renovarVitrine = () => revalidateTag('vitrine', { expire: 0 });
export async function entregas(): Promise<Entrega[]> {
  return dados(await bancoPublico().from('entregas').select('id,nome,preco_centavos').eq('ativo', true).order('preco_centavos')).map(e => ({ id: e.id, nome: e.nome, preco: e.preco_centavos }));
}
