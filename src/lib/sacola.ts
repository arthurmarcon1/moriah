// Regras puras da sacola: usadas no servidor e testadas sem banco.
import { z } from 'zod';
import type { Foto, Kit, Peca } from './vitrine';

export const esquemaItem = z.union([
  z.object({ v: z.uuid(), q: z.number().int().min(1).max(20) }).strict(),
  z.object({ k: z.uuid(), vs: z.array(z.uuid()).min(1).max(6), q: z.number().int().min(1).max(20) }).strict(),
]);
export const esquemaSacola = z.array(esquemaItem).max(30);
export type Item = z.infer<typeof esquemaItem>;
export type LinhaSacola = { chave: string; item: Item; nome: string; detalhe: string; foto: Foto | null; slug: string | null; unitario: number; total: number; podeMais: boolean };
export type Conferida = { linhas: LinhaSacola[]; itens: Item[]; subtotal: number; avisos: string[] };

export const pecasDe = (i: Item) => 'v' in i ? [i.v] : i.vs;
export const chaveDe = (i: Item) => 'v' in i ? i.v : [i.k, ...i.vs].join('+');

/** Junta repetidos, recusa o que não existe e corta o que passa do estoque, somando kit com peça avulsa. */
export function conferir(entrada: Item[], pecas: Peca[], kits: Kit[]): Conferida {
  const mapa = new Map(pecas.flatMap(p => p.tamanhos.map(t => [t.id, { p, t }] as const)));
  const livre = new Map([...mapa].map(([id, x]) => [id, x.t.livre]));
  const juntos = new Map<string, Item>(), avisos: string[] = [];
  for (const i of entrada) { const c = chaveDe(i), j = juntos.get(c); juntos.set(c, j ? { ...j, q: j.q + i.q } : { ...i }); }
  const prontos: Omit<LinhaSacola, 'podeMais'>[] = [];
  for (const [chave, item] of juntos) {
    const partes = pecasDe(item).map(id => mapa.get(id));
    if (partes.some(x => !x)) { avisos.push('Uma peça saiu da vitrine e foi retirada da sacola.'); continue; }
    const ps = partes as { p: Peca; t: Peca['tamanhos'][number] }[];
    const rotulo = (x: typeof ps[number]) => [x.p.nome, x.t.tamanho, x.t.cor].filter(Boolean).join(' ');
    let nome = ps[0].p.nome, detalhe = ['Tamanho ' + ps[0].t.tamanho, ps[0].t.cor].filter(Boolean).join(', '), unitario = ps[0].p.preco;
    if ('k' in item) {
      const kit = kits.find(k => k.id === item.k);
      if (!kit || kit.grupos.length !== ps.length || !kit.grupos.every((g, n) => g.pecas.some(p => p.id === ps[n].p.id))) { avisos.push('Um kit mudou e foi retirado da sacola. Monte de novo.'); continue; }
      nome = kit.nome; detalhe = ps.map(rotulo).join(' + '); unitario = kit.preco;
    }
    const uso = new Map<string, number>(); for (const id of pecasDe(item)) uso.set(id, (uso.get(id) ?? 0) + 1);
    const cabe = Math.min(...[...uso].map(([id, n]) => Math.floor((livre.get(id) ?? 0) / n)));
    const q = Math.min(item.q, cabe, 20);
    const falado = 'k' in item ? `${nome} (${detalhe})` : rotulo(ps[0]);
    if (q < 1) { avisos.push(`${falado} não está mais disponível nessa quantidade e saiu da sacola.`); continue; }
    if (q < item.q) avisos.push(`${falado}: ajustamos para ${q}, que é o que temos disponível.`);
    for (const [id, n] of uso) livre.set(id, (livre.get(id) ?? 0) - n * q);
    prontos.push({ chave, item: { ...item, q }, nome, detalhe, foto: ps[0].p.fotos[0] ?? null, slug: 'v' in item ? ps[0].p.slug : null, unitario, total: unitario * q });
  }
  const linhas = prontos.map(l => ({ ...l, podeMais: l.item.q < 20 && pecasDe(l.item).every(id => (livre.get(id) ?? 0) > 0) }));
  return { linhas, itens: linhas.map(l => l.item), subtotal: linhas.reduce((s, l) => s + l.total, 0), avisos };
}
