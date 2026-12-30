'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';

// Mesma parede da loja nas três: só o look muda. A primeira volta no fim para o ciclo fechar sem salto.
const FOTOS = [['parede-moriah', 'Vestido floral marinho, em frente ao letreiro da Moriah'], ['vestido-floral-azul-1', 'Vestido floral azul claro'], ['vestido-floral-marinho-2', 'Vestido floral marinho, de lado'], ['parede-moriah', '']];
let pausado = false;
/** Abertura: texto de um lado e a foto inteira do outro, trocando de look devagar. */
export function Abertura({ children }: { children: React.ReactNode }) {
  const [parado, setParado] = useState(pausado);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => setParado(true)); }, []);
  useEffect(() => { pausado = parado; if (parado) document.documentElement.dataset.parado = ''; else delete document.documentElement.dataset.parado; }, [parado]);
  return <section className="abertura" id="inicio">
    <div className="texto">{children}</div>
    <div className="retrato">{FOTOS.map(([f, alt], n) => <Image key={n} src={`/fotos/${f}.webp`} alt={alt} width={1500} height={1876} quality={88} sizes="(max-width:800px) 100vw, 60vw" preload={n === 0} loading={n === 0 ? undefined : 'eager'} fetchPriority={n === 0 ? undefined : 'low'} />)}</div>
    <button className="pausa" onClick={() => setParado(!parado)}>{parado ? 'Ligar animações' : 'Pausar animações'}</button>
  </section>;
}
