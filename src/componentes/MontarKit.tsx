'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { brl } from '@/lib/loja';
import type { Kit } from '@/lib/vitrine';
import { Cabide, Laco } from './Laco';
import { useSacola } from './Sacola';
import { Tamanhos } from './Tamanhos';

const CHAMADA: Record<string, string> = { Saias: 'Escolha a saia', Blusas: 'Escolha a blusa' };
export function MontarKit({ kit }: { kit: Kit }) {
  const sacola = useSacola(), cena = useRef<HTMLDivElement>(null), [pecas, setPecas] = useState<Record<number, string>>({}), [tams, setTams] = useState<Record<number, string>>({});
  const grupos = kit.grupos.map(g => { const peca = g.pecas.find(p => p.id === pecas[g.grupo]) ?? g.pecas[0]; return { ...g, peca, tam: peca.tamanhos.find(t => t.id === tams[g.grupo] && t.livre > 0)?.id ?? '' }; });
  const pronto = grupos.every(g => g.tam);
  return <div className="dentro">
    <div className="cena arara" ref={cena} data-surge>{[...grupos].reverse().map(g => <div className="pendura" key={g.grupo}><div className="balanca" key={g.peca.id}><Cabide />{g.peca.fotos[0] && <span className="q"><Image src={g.peca.fotos[0].src} alt={g.peca.nome} fill quality={88} sizes="(max-width:760px) 46vw, 300px" /></span>}</div></div>)}
      <div className={`etiqueta ${pronto ? 'pronta' : ''}`}><Laco /><span>Kit presente</span><b>{brl(kit.preco)}</b></div></div>
    <div><h2 data-surge>Uma saia, uma blusa, <i>um look pronto</i></h2><p>Combine a saia com regata ou t-shirt e leve as duas peças por {brl(kit.preco)}.</p>
      {grupos.map((g, n) => <fieldset key={g.grupo}><legend>{CHAMADA[g.peca.categoria] ?? `Escolha a peça ${n + 1}`}</legend>
        <div className="op">{g.pecas.map(p => <label key={p.id}><input type="radio" name={`grupo-${g.grupo}`} checked={g.peca.id === p.id} onChange={() => { setPecas({ ...pecas, [g.grupo]: p.id }); setTams({ ...tams, [g.grupo]: '' }); }} />{p.fotos[0] && <Image src={p.fotos[0].src} alt="" width={64} height={80} />}<span>{p.nome}</span></label>)}</div>
        <Tamanhos rotulo={`Tamanho de ${g.peca.nome}`} lista={g.peca.tamanhos} escolhido={g.tam} escolher={id => setTams({ ...tams, [g.grupo]: id })} />
      </fieldset>)}
      <button className="bt claro" disabled={!pronto} onClick={() => { void sacola.colocar({ k: kit.id, vs: grupos.map(g => g.tam), q: 1 }, cena.current?.querySelector('.q')); setTams({}); }}>{pronto ? 'Colocar kit na sacola' : 'Escolha os dois tamanhos'}</button></div>
  </div>;
}
