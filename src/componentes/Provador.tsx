'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const LOOKS = [
  { f: 'parede-moriah', a: 'Modelo com vestido floral marinho em frente à parede verde da loja, com o letreiro dourado Moriah', n: 'Floral marinho' },
  { f: 'vestido-floral-azul-1', a: 'A mesma modelo com vestido floral azul de amarração na cintura', n: 'Floral azul' },
  { f: 'vestido-floral-branco-1', a: 'A mesma modelo com vestido claro de flores miúdas', n: 'Floral branco' },
  { f: 'vestido-floral-marinho-2', a: 'O vestido floral marinho visto de lado', n: 'Marinho de lado' },
];
let jaAbriu = false, pausado = false;
/** Abertura: a cortina do provador abre e a modelo troca de look na parede da loja. */
export function Provador({ children }: { children: React.ReactNode }) {
  const [n, setN] = useState(0), [antes, setAntes] = useState(-1), [parado, setParado] = useState(pausado), [cortina] = useState(!jaAbriu);
  const ir = (i: number) => { setAntes(n); setN(i); };
  useEffect(() => { jaAbriu = true; if (matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => setParado(true)); }, []);
  useEffect(() => { pausado = parado; if (parado) document.documentElement.dataset.parado = ''; else delete document.documentElement.dataset.parado; }, [parado]);
  useEffect(() => { if (parado) return; const t = setInterval(() => { if (!document.hidden) { setAntes(n); setN((n + 1) % LOOKS.length); } }, 5200); return () => clearInterval(t); }, [n, parado]);
  return <section className="provador" id="inicio">
    <div className="parede">{LOOKS.map((l, i) => <Image key={l.f} className={i === n ? 'agora' : i === antes ? 'saindo' : ''} src={`/fotos/${l.f}.webp`} alt={i === n ? l.a : ''} aria-hidden={i !== n} fill quality={88} sizes="(max-width:760px) 100vw, 60vw" preload={i === 0} loading={i ? 'eager' : undefined} fetchPriority={i ? 'low' : undefined} />)}<span className="luz" aria-hidden="true" /></div>
    <div className="texto">{children}</div>
    <div className="trocar"><div role="group" aria-label="Trocar o look">{LOOKS.map((l, i) => <button key={l.f} aria-label={l.n} aria-pressed={i === n} onClick={() => ir(i)}><span key={i === n ? `v${n}` : 'p'} /></button>)}</div>
      <button className="pausa" onClick={() => setParado(!parado)}>{parado ? 'Ligar animações' : 'Pausar animações'}</button></div>
    {cortina && <div className="cortina" aria-hidden="true"><span /><span /></div>}
  </section>;
}
