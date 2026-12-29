'use client';
// Estoque, pedidos e histórico da demonstração. Fica tudo no navegador de quem abre: nada sai do aparelho.
import { useSyncExternalStore } from 'react';
import type { Endereco } from './cliente';
import { MINUTOS_RESERVA } from './loja';
import { pecasDe, type Item, type LinhaSacola } from './sacola';
import { PECAS, type Peca } from './vitrine';

export type Pedido = { id: string; numero: number; status: string; cliente: { nome: string; email: string; telefone: string }; entrega: string; entregaNome: string; frete: number; total: number; endereco: Endereco | null; criado: string; expira: string; linhas: { nome: string; qtd: number; valor: number }[]; pecas: { id: string; qtd: number }[] };
export type Movimento = { id: number; variacao: string; delta: number; motivo: string; pedido?: number; quando: string };
export type Estado = { estoque: Record<string, { e: number; r: number }>; pedidos: Pedido[]; movimentos: Movimento[] };

const CHAVE = 'moriah-demo-1', MUDOU = 'moriah-demo-mudou';
const INICIAL: Estado = { estoque: Object.fromEntries(PECAS.flatMap(p => p.tamanhos.map(t => [t.id, { e: t.livre, r: 0 }]))), pedidos: [], movimentos: [] };
let texto: string | null = null, atual = INICIAL;
export function ler(): Estado {
  let t: string | null; try { t = localStorage.getItem(CHAVE); } catch { return atual; }
  if (t !== texto) { texto = t; try { const x = t ? JSON.parse(t) as Estado : null; atual = x ? { ...x, estoque: { ...INICIAL.estoque, ...x.estoque } } : INICIAL; } catch { atual = INICIAL; } }
  return atual;
}
/** Copia, muda e grava de uma vez. Reserva vencida volta para a vitrine antes de qualquer mudança. */
export function alterar<T>(f: (e: Estado) => T): T {
  const e = structuredClone(ler());
  for (const p of e.pedidos) if (p.status === 'aguardando_pagamento' && new Date(p.expira) <= new Date()) { p.status = 'expirado'; for (const i of p.pecas) e.estoque[i.id].r -= i.qtd; }
  const r = f(e); atual = e;
  try { const t = JSON.stringify(e); localStorage.setItem(CHAVE, t); texto = t; } catch {}
  dispatchEvent(new Event(MUDOU)); return r;
}
const ouvir = (f: () => void) => { addEventListener(MUDOU, f); addEventListener('storage', f); return () => { removeEventListener(MUDOU, f); removeEventListener('storage', f); }; };
export const useDemo = () => useSyncExternalStore(ouvir, ler, () => INICIAL);
/** false enquanto a página ainda mostra o que veio pronto no HTML. */
export const useNoNavegador = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const comEstoque = (p: Peca, e: Estado): Peca => ({ ...p, tamanhos: p.tamanhos.map(t => ({ ...t, livre: e.estoque[t.id] ? e.estoque[t.id].e - e.estoque[t.id].r : 0 })) });
const anotar = (e: Estado, variacao: string, delta: number, motivo: string, pedido?: number) => { e.estoque[variacao].e += delta; e.movimentos.unshift({ id: (e.movimentos[0]?.id ?? 0) + 1, variacao, delta, motivo, pedido, quando: new Date().toISOString() }); };

/** Mesma ordem da loja real: primeiro reserva, e só o pagamento baixa o estoque. */
export const reservar = (itens: Item[], linhas: LinhaSacola[], resto: Pick<Pedido, 'cliente' | 'entrega' | 'entregaNome' | 'frete' | 'total' | 'endereco'>) => alterar(e => {
  const agora = Date.now(), soma = new Map<string, number>(); for (const i of itens) for (const id of pecasDe(i)) soma.set(id, (soma.get(id) ?? 0) + i.q);
  const p: Pedido = { ...resto, id: crypto.randomUUID(), numero: 1001 + e.pedidos.length, status: 'aguardando_pagamento', criado: new Date(agora).toISOString(), expira: new Date(agora + MINUTOS_RESERVA * 60_000).toISOString(), linhas: linhas.map(l => ({ nome: `${l.nome}, ${l.detalhe}`, qtd: l.item.q, valor: l.total })), pecas: [...soma].map(([id, qtd]) => ({ id, qtd })) };
  for (const i of p.pecas) e.estoque[i.id].r += i.qtd;
  e.pedidos.unshift(p); return p.id;
});
export const pagar = (id: string) => alterar(e => { const p = e.pedidos.find(x => x.id === id); if (p?.status !== 'aguardando_pagamento') return; p.status = 'pago'; for (const i of p.pecas) { e.estoque[i.id].r -= i.qtd; anotar(e, i.id, -i.qtd, 'venda_site', p.numero); } });
export const mover = (variacao: string, delta: number, motivo: string) => alterar(e => { const v = e.estoque[variacao]; if (!v || v.e + delta < v.r) return false; anotar(e, variacao, delta, motivo); return true; });
export const mudarPedido = (id: string, de: string[], para: string, devolver = false) => alterar(e => { const p = e.pedidos.find(x => x.id === id); if (!p || !de.includes(p.status)) return false; p.status = para; if (devolver) for (const i of p.pecas) anotar(e, i.id, i.qtd, 'devolucao', p.numero); return true; });
export const recomecar = () => { alterar(e => Object.assign(e, structuredClone(INICIAL))); };
