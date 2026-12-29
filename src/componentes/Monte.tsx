'use client';
import { useEffect, useState } from 'react';

let pausado = false;
/** Abertura: o nome da loja em letras douradas e a luz que nasce atrás do monte Moriá (Gênesis 22). */
export function Monte({ children }: { children: React.ReactNode }) {
  const [parado, setParado] = useState(pausado);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => setParado(true)); }, []);
  useEffect(() => { pausado = parado; if (parado) document.documentElement.dataset.parado = ''; else delete document.documentElement.dataset.parado; }, [parado]);
  return <section className="monte" id="inicio">
    <div className="ceu" aria-hidden="true"><span /><span /></div>
    <div className="nome" role="img" aria-label="Moriah">{[...'MORIAH'].map((l, n) => <span key={n} aria-hidden="true" style={{ '--n': n } as React.CSSProperties}><span>{l}</span></span>)}</div>
    <div className="serra" aria-hidden="true"><i className="cruz" /><svg viewBox="0 0 1440 400" preserveAspectRatio="none">
      <defs><linearGradient id="fio-luz" gradientUnits="userSpaceOnUse" x1="470" x2="970" y1="0" y2="0"><stop offset="0" stopColor="#fff3d3" stopOpacity="0" /><stop offset=".5" stopColor="#fff3d3" /><stop offset="1" stopColor="#fff3d3" stopOpacity="0" /></linearGradient></defs>
      <path className="longe" d="M0 214 96 176 168 196 286 128 352 160 440 104 520 150 720 40 850 128 922 100 1010 164 1118 112 1204 170 1300 130 1440 200V400H0Z" />
      <path className="meio" d="M0 300 120 246 214 270 356 196 452 238 566 160 640 132 720 40 776 116 838 150 930 226 1040 190 1160 262 1282 214 1440 282V400H0Z" />
      <path className="fio" d="M452 238 566 160 640 132 720 40 776 116 838 150 930 226" vectorEffect="non-scaling-stroke" />
      <path className="perto" d="M0 366 210 300 380 340 600 268 760 318 960 272 1150 336 1310 292 1440 330V400H0Z" /></svg></div>
    <div className="texto">{children}</div>
    <figure className="palavra"><blockquote>No monte do Senhor <i>se proverá</i></blockquote><figcaption>Gênesis 22:14</figcaption></figure>
    <button className="pausa" onClick={() => setParado(!parado)}>{parado ? 'Ligar animações' : 'Pausar animações'}</button>
  </section>;
}
