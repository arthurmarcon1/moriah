import Image from 'next/image';
import { Fragment } from 'react';
import { Abertura } from '@/componentes/Abertura';
import { MontarKit } from '@/componentes/MontarKit';
import { Passarela } from '@/componentes/Passarela';
import { VerCategoria, Vitrine } from '@/componentes/Vitrine';
import { LOJA, brl } from '@/lib/loja';
import { vitrine } from '@/lib/vitrine';

// slug = peça do catálogo. Se ela não estiver à venda no site, o look leva ao WhatsApp.
const LOOKS = [
  { foto: 'conjunto-colete-pantalona-2', nome: 'Conjunto colete e pantalona', slug: 'conjunto-colete-e-pantalona', l: 1400, a: 1752 },
  { foto: 'vestido-floral-marinho-1', nome: 'Vestido floral marinho', slug: 'vestido-floral-marinho', l: 1500, a: 1877 },
  { foto: 'colete-2', nome: 'Colete texturizado', slug: 'colete-texturizado', l: 1500, a: 1875 },
  { foto: 'vestido-verde', nome: 'Vestido verde de alcinha', slug: 'vestido-verde-de-alcinha', l: 1500, a: 1878 },
  { foto: 'calca-flare-1', nome: 'Calça jeans flare', slug: 'calca-jeans-flare', l: 1500, a: 1875 },
  { foto: 'vestido-floral-branco-1', nome: 'Vestido floral branco', slug: 'vestido-floral-branco', l: 1500, a: 1877 },
  { foto: 'vestido-preto', nome: 'Vestido preto', slug: 'vestido-preto', l: 1500, a: 1874 },
];
const Sobe = ({ n, children }: { n: number; children: React.ReactNode }) => <span className="sobe" style={{ '--n': n } as React.CSSProperties}><span>{children}</span></span>;
const VERSO = ['No', 'monte', 'do', 'Senhor', 'se', 'proverá'];

export default async function Inicio() {
  const v = await vitrine().catch(e => { console.error('Vitrine indisponível', e instanceof Error ? e.message : e); return null; });
  const kit = v?.kits.find(k => k.grupos.length && k.grupos.every(g => g.pecas.length)), eles = v?.pecas.filter(p => p.categoria === 'Para eles') ?? [];
  const looks = LOOKS.map(k => ({ ...k, foto: `/fotos/${k.foto}.webp`, slug: v?.pecas.some(p => p.slug === k.slug) ? k.slug : null }));
  return <>
    <Abertura><h1><Sobe n={0}>Elegância</Sobe> <Sobe n={1}>com <i>propósito</i></Sobe></h1>
      <p>Moda cristã feminina, do casual ao elegante. Escolha, pague e receba sem esperar atendimento.</p>
      <div className="acoes"><a className="bt claro" href="#pecas">Ver as peças</a>{kit && <a className="bt linha" href="#kit">Montar um kit</a>}</div></Abertura>
    <section className="faixa verso"><figure><blockquote>{VERSO.map((p, n) => <Fragment key={p}><span style={{ '--n': n } as React.CSSProperties}>{n > 3 ? <i>{p}</i> : p}</span>{' '}</Fragment>)}</blockquote><figcaption>Gênesis 22:14</figcaption></figure></section>
    <section className="faixa vitrine" id="pecas"><div className="dentro">{v ? <Vitrine pecas={v.pecas} /> : <><h2>Nossas <i>peças</i></h2><p style={{ marginTop: 16 }}>A vitrine está fora do ar por alguns instantes. Atualize a página ou fale com a gente no <a href={LOJA.whatsapp}>WhatsApp</a>.</p></>}</div></section>
    <Passarela looks={looks} whatsapp={LOJA.whatsapp} />
    {kit && <section className="faixa kit" id="kit"><MontarKit kit={kit} /></section>}
    {eles.length > 0 && <section className="faixa eles" id="eles"><div className="dentro">
      <div className="dupla"><Image src="/fotos/polo-mormaii.webp" alt="Polos Mormaii em cinza, verde e marinho" width={1500} height={2005} quality={88} sizes="(max-width:760px) 46vw, 380px" data-surge /><Image src="/fotos/camiseta-mormaii.webp" alt="Camiseta Mormaii verde clara no cabide" width={1500} height={2005} quality={88} sizes="(max-width:760px) 46vw, 380px" data-surge style={{ '--n': 2 } as React.CSSProperties} /></div>
      <div className="texto" data-surge><h2>Para <i>eles</i></h2><p>Polos e camisetas para o dia a dia, a partir de {brl(Math.min(...eles.map(p => p.preco)))}.</p><VerCategoria categoria="Para eles">Ver peças masculinas</VerCategoria></div></div></section>}
    <section className="faixa presente"><div className="dentro" data-surge><h2>Cartão <i>presente</i></h2><div><p>Quem você ama escolhe a peça. Peça o seu cartão presente Moriah pelo WhatsApp.</p><a className="bt claro" href={LOJA.whatsapp}>Pedir pelo WhatsApp</a></div></div></section>
    <section className="faixa visita" id="visita"><div className="dentro"><div className="texto" data-surge><h2>A loja também está de <i>portas abertas</i></h2><p>Compre pelo site e retire em Santa Maria, ou passe para provar com calma. Se ficar dúvida de tamanho, a gente responde no WhatsApp.</p><div className="acoes"><a className="bt" href={LOJA.whatsapp}>Falar no WhatsApp</a><a className="bt linha" href={LOJA.instagram}>Ver o Instagram</a></div></div>
      <div className="janela"><Image src="/fotos/manequins.webp" alt="Vestidos em manequins na loja da Moriah" width={1500} height={2000} quality={88} sizes="(max-width:760px) 100vw, 640px" /></div></div>
      <ul className="dentro garantias">{['Compre no site', 'Retire na loja', 'Pix ou cartão', 'Peça reservada enquanto você paga'].map((t, n) => <li key={t} data-surge style={{ '--n': n } as React.CSSProperties}>{t}</li>)}</ul></section>
  </>;
}
