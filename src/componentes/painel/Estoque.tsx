'use client';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { moverEstoque } from '@/app/painel/acoes';
import { useFala } from './Fala';
export type PecaEstoque = { id: string; nome: string; ativo: boolean; foto: string | null; tamanhos: { id: string; rotulo: string; estoque: number; reservado: number }[] };
export function Estoque({ pecas }: { pecas: PecaEstoque[] }) {
  const [busca, setBusca] = useState(''), [indo, comecar] = useTransition(), { falar, fala } = useFala();
  const mover = (p: PecaEstoque, t: PecaEstoque['tamanhos'][number], d: 1 | -1) => comecar(async () => {
    const r = await moverEstoque(t.id, d, d < 0 ? 'venda_balcao' : 'reposicao');
    if (!r.ok) return falar(r.erro);
    falar(`${d < 0 ? 'Venda no balcão' : 'Reposição'}: ${p.nome} ${t.rotulo}.`, () => comecar(async () => { const x = await moverEstoque(t.id, -d, 'ajuste'); falar(x.ok ? 'Desfeito.' : x.erro); }));
  });
  const lista = pecas.filter(p => p.nome.toLowerCase().includes(busca.trim().toLowerCase()));
  return <>
    <input className="busca" style={{ width: '100%', maxWidth: 420, flex: 'none' }} type="search" placeholder="Buscar peça" aria-label="Buscar peça" value={busca} onChange={e => setBusca(e.target.value)} />
    <div aria-busy={indo}>{lista.map(p => <div className="linhaP" key={p.id}>{p.foto ? <Image src={p.foto} alt="" width={48} height={60} /> : <span />}<div><b>{p.nome}</b> {!p.ativo && <span className="tag">Pausada</span>}
      <div className="est">{p.tamanhos.map(t => <div key={t.id} className={t.estoque - t.reservado < 2 ? 'baixo' : ''}><span>{t.rotulo}</span><button disabled={indo || t.estoque - t.reservado < 1} aria-label={`Venda no balcão, ${p.nome} ${t.rotulo}`} onClick={() => mover(p, t, -1)}>−</button><b>{t.estoque}</b><button disabled={indo} aria-label={`Repor ${p.nome} ${t.rotulo}`} onClick={() => mover(p, t, 1)}>+</button>{t.reservado > 0 && <span className="nota" style={{ padding: '0 8px 0 0' }}>{t.reservado} reserv.</span>}</div>)}</div></div></div>)}
      {!lista.length && <p style={{ marginTop: 18 }}>Nenhuma peça encontrada.</p>}</div>{fala}</>;
}
