'use client';
import { startTransition, useDeferredValue, useEffect, useState } from 'react';
import { CATEGORIAS } from '@/lib/loja';
import type { Peca } from '@/lib/vitrine';
import { CartaoPeca } from './CartaoPeca';

const simples = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TODAS = 'Todas', EVENTO = 'moriah-categoria';
export function Vitrine({ pecas }: { pecas: Peca[] }) {
  const [cat, setCat] = useState(TODAS), [busca, setBusca] = useState('');
  useEffect(() => {
    const daUrl = () => { const c = new URLSearchParams(location.search).get('categoria'); startTransition(() => setCat(c && CATEGORIAS.includes(c) ? c : TODAS)); };
    daUrl(); addEventListener('popstate', daUrl); addEventListener(EVENTO, daUrl);
    return () => { removeEventListener('popstate', daUrl); removeEventListener(EVENTO, daUrl); };
  }, []);
  const q = simples(useDeferredValue(busca).trim()), lista = pecas.filter(p => (cat === TODAS || p.categoria === cat) && (!q || simples(`${p.nome} ${p.categoria} ${p.descricao}`).includes(q)));
  const trocar = (c: string) => { startTransition(() => setCat(c)); history.replaceState(null, '', c === TODAS ? '/' : `/?categoria=${encodeURIComponent(c)}`); };
  return <>
    <div className="cab" data-surge><h2>Peças na <i>arara</i></h2><input className="busca" type="search" placeholder="Buscar peça" aria-label="Buscar peça" value={busca} onChange={e => setBusca(e.target.value)} /></div>
    <div className="filtros" role="group" aria-label="Categorias">{[TODAS, ...CATEGORIAS.filter(c => pecas.some(p => p.categoria === c))].map(c => <button key={c} aria-pressed={cat === c} onClick={() => trocar(c)}>{c}<sup>{c === TODAS ? pecas.length : pecas.filter(p => p.categoria === c).length}</sup></button>)}</div>
    <p className="nota" role="status">{lista.length === 1 ? '1 peça' : `${lista.length} peças`}</p>
    <div className="grade arara">{lista.map((p, n) => <CartaoPeca key={p.id} peca={p} n={n} primeira={n < 2} />)}</div>
    {!lista.length && <p>Nenhuma peça encontrada. Tente outra palavra ou categoria.</p>}
  </>;
}
export function VerCategoria({ categoria, children }: { categoria: string; children: React.ReactNode }) {
  return <button className="bt claro" onClick={() => { history.replaceState(null, '', `/?categoria=${encodeURIComponent(categoria)}`); dispatchEvent(new Event(EVENTO)); document.getElementById('pecas')?.scrollIntoView(); }}>{children}</button>;
}
