'use client';
import Image from 'next/image';
import Link, { useLinkStatus } from 'next/link';
import { ViewTransition } from 'react';
import { brl } from '@/lib/loja';
import type { Peca } from '@/lib/vitrine';
import { Cabide } from './Laco';

const Abrindo = () => <span className="abrindo" data-indo={useLinkStatus().pending || undefined} />;
/** Peça pendurada na arara. A foto viaja até a página da peça quando a pessoa toca. */
export function CartaoPeca({ peca: p, n, primeira }: { peca: Peca; n: number; primeira?: boolean }) {
  const livres = p.tamanhos.reduce((s, t) => s + t.livre, 0), [f, g] = p.fotos;
  return <Link className="peca" href={`/peca/${p.slug}`} data-surge style={{ '--n': n % 4 } as React.CSSProperties}>
    <span className="pendura"><span className="balanca"><Cabide />
      <ViewTransition name={`peca-${p.id}`} share="voar" update="voar" default="none"><span className="q" style={{ aspectRatio: f ? `${f.l}/${f.a}` : '4/5' }}>
        {f && <Image src={f.src} alt={f.alt} fill quality={88} sizes="(max-width:680px) 50vw, (max-width:1000px) 33vw, 320px" loading={primeira ? 'eager' : 'lazy'} />}
        {g && <Image src={g.src} alt="" fill quality={88} sizes="(max-width:680px) 50vw, (max-width:1000px) 33vw, 320px" loading="lazy" />}
        {livres === 0 ? <span className="fim">Esgotado</span> : livres === 1 ? <span className="fim">Última peça</span> : livres <= 4 && <span className="fim">Últimas peças</span>}<Abrindo /></span></ViewTransition>
      <strong>{p.nome}</strong><span className="valor">{brl(p.preco)}</span></span></span></Link>;
}
