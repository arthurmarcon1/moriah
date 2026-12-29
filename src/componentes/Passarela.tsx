'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
export type Look = { foto: string; nome: string; slug: string | null; l: number; a: number };
/** Em telas largas, rolar para baixo faz os looks desfilarem de lado. No celular, é só arrastar. */
export function Passarela({ looks, whatsapp }: { looks: Look[]; whatsapp: string }) {
  const secao = useRef<HTMLElement>(null), trilho = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = secao.current, t = trilho.current; if (!s || !t) return;
    const largo = matchMedia('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)'); let q = 0;
    const andar = () => { q = 0; if (!largo.matches) return; const sobra = t.scrollWidth - innerWidth, p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / Math.max(1, s.offsetHeight - innerHeight))); t.style.transform = `translate3d(${-sobra * p}px,0,0)`; s.style.setProperty('--p', p.toFixed(4)); };
    const medir = () => { s.toggleAttribute('data-desfile', largo.matches); s.style.height = largo.matches ? `${innerHeight + Math.max(0, t.scrollWidth - innerWidth)}px` : ''; t.style.transform = ''; andar(); };
    const rolou = () => { if (!q) q = requestAnimationFrame(andar); };
    // Quem navega por teclado também vê a peça em foco.
    const foco = (e: FocusEvent) => { if (!largo.matches || !(e.target instanceof HTMLElement) || !e.target.matches(':focus-visible')) return; const sobra = Math.max(1, t.scrollWidth - innerWidth), x = e.target.getBoundingClientRect().left - t.getBoundingClientRect().left - innerWidth / 3; scrollTo({ top: s.offsetTop + Math.max(0, Math.min(1, x / sobra)) * (s.offsetHeight - innerHeight), behavior: 'instant' }); };
    medir();
    // A passarela muda a altura da página; quem chegou por um link com # volta para o lugar certo.
    const alvo = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (alvo) requestAnimationFrame(() => requestAnimationFrame(() => alvo.scrollIntoView({ behavior: 'instant' })));
    const o = new ResizeObserver(medir); o.observe(document.documentElement); addEventListener('scroll', rolou, { passive: true }); t.addEventListener('focusin', foco);
    return () => { o.disconnect(); removeEventListener('scroll', rolou); t.removeEventListener('focusin', foco); cancelAnimationFrame(q); };
  }, []);
  return <section className="passarela" id="looks" ref={secao}><div className="palco"><span className="gigante" aria-hidden="true">Moriah</span>
    <div className="trilho" ref={trilho}><header><h2>Na nossa <i>passarela</i></h2><p>Os looks da Moriah, na rua e na loja.</p></header>
      {looks.map(k => { const dentro = <><span className="moldura" style={{ aspectRatio: `${k.l}/${k.a}` }}><Image src={k.foto} alt={k.nome} fill quality={88} sizes="(max-width:899px) 74vw, 520px" /></span><strong>{k.nome}</strong><span className="ir">{k.slug ? 'Ver a peça' : 'Consultar no WhatsApp'}</span></>; return k.slug ? <Link className="look" key={k.foto} href={`/peca/${k.slug}`} prefetch={false}>{dentro}</Link> : <a className="look" key={k.foto} href={whatsapp}>{dentro}</a>; })}
    </div></div></section>;
}
