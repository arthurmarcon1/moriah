'use client';
import Image from 'next/image';
import { ViewTransition, useRef, useState } from 'react';
import { brl } from '@/lib/loja';
import type { Peca } from '@/lib/vitrine';
import { useSacola } from './Sacola';
import { Tamanhos } from './Tamanhos';

export function Ficha({ peca }: { peca: Peca }) {
  const sacola = useSacola(), [tam, setTam] = useState(''), [foto, setFoto] = useState(0), trilho = useRef<HTMLDivElement>(null);
  const t = peca.tamanhos.find(x => x.id === tam), esgotada = peca.tamanhos.every(x => x.livre < 1), f0 = peca.fotos[0];
  return <div className="ficha">
    <div className="palco-peca"><ViewTransition name={`peca-${peca.id}`} share="voar" default="none"><div className="fotos" ref={trilho} tabIndex={0} role="group" aria-label="Fotos da peça" style={{ aspectRatio: f0 ? `${f0.l}/${f0.a}` : '4/5' }} onScroll={e => setFoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>{peca.fotos.map((f, n) => <Image key={f.src} src={f.src} alt={f.alt} width={f.l > 10 ? f.l : 1200} height={f.a > 10 ? f.a : 1500} quality={88} sizes="(max-width:700px) 100vw, 640px" preload={n === 0} />)}</div></ViewTransition>
      {peca.fotos.length > 1 && <div className="miudos">{peca.fotos.map((f, n) => <button key={f.src} aria-label={`Ver foto ${n + 1}`} aria-pressed={foto === n} onClick={() => trilho.current?.scrollTo({ left: n * trilho.current.clientWidth, behavior: 'smooth' })}><Image src={f.src} alt="" width={60} height={75} /></button>)}</div>}</div>
    <div className="info"><h1>{peca.nome}</h1><span className="preco">{brl(peca.preco)}</span>{peca.descricao && <p>{peca.descricao}</p>}
      <div><b>Tamanho</b><Tamanhos lista={peca.tamanhos} escolhido={tam} escolher={setTam} /></div>
      <p className="nota" role="status">{esgotada ? 'Esta peça esgotou. Fale com a gente no WhatsApp para saber da reposição.' : !t ? 'Escolha o tamanho para ver a disponibilidade.' : t.livre === 1 ? 'Última peça neste tamanho.' : `${t.livre} peças neste tamanho.`}</p>
      <button className="bt cheio" disabled={!t || t.livre < 1} onClick={() => t && void sacola.colocar({ v: t.id, q: 1 }, trilho.current)}>{esgotada ? 'Esgotado' : 'Colocar na sacola'}</button></div>
  </div>;
}
