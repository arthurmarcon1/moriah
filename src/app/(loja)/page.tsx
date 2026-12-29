import Image from 'next/image';
import { Fragment } from 'react';
import { Fita } from '@/componentes/Laco';
import { MontarKit } from '@/componentes/MontarKit';
import { Monte } from '@/componentes/Monte';
import { Passarela } from '@/componentes/Passarela';
import { VerCategoria, Vitrine } from '@/componentes/Vitrine';
import { LOJA, brl } from '@/lib/loja';
import { vitrine } from '@/lib/vitrine';

// slug = peça do catálogo. Se ela não estiver à venda no site, o look leva ao WhatsApp.
const LOOKS = [
  { foto: 'vestido-tomara-que-caia-1', nome: 'Vestido longo vermelho', slug: 'vestido-longo-vermelho', l: 589, a: 737 },
  { foto: 'conjunto-colete-pantalona-1', nome: 'Conjunto colete e pantalona', slug: 'conjunto-colete-e-pantalona', l: 528, a: 660 },
  { foto: 'vestido-floral-marinho-2', nome: 'Vestido floral marinho', slug: 'vestido-floral-marinho', l: 588, a: 737 },
  { foto: 'saia-lapis-vinho-2', nome: 'Saia lápis vinho', slug: 'saia-lapis-vinho', l: 460, a: 575 },
  { foto: 'vestido-verde', nome: 'Vestido verde de alcinha', slug: 'vestido-verde-de-alcinha', l: 400, a: 455 },
  { foto: 'colete-1', nome: 'Colete texturizado', slug: 'colete-texturizado', l: 578, a: 722 },
  { foto: 'vestido-frente-unica-2', nome: 'Vestido longo com fivela', slug: 'vestido-longo-com-fivela', l: 588, a: 737 },
  { foto: 'calca-flare-1', nome: 'Calça jeans flare', slug: 'calca-jeans-flare', l: 460, a: 575 },
];
const Palavras = ({ t }: { t: string }) => t.split(' ').map((p, n) => <Fragment key={p}><span className="sobe" style={{ '--n': n } as React.CSSProperties}><span>{p}</span></span>{' '}</Fragment>);

export default async function Inicio() {
  const v = await vitrine().catch(e => { console.error('Vitrine indisponível', e instanceof Error ? e.message : e); return null; });
  const kit = v?.kits.find(k => k.grupos.length && k.grupos.every(g => g.pecas.length)), eles = v?.pecas.filter(p => p.categoria === 'Para eles') ?? [];
  const looks = LOOKS.map(k => ({ ...k, foto: `/fotos/${k.foto}.webp`, slug: v?.pecas.some(p => p.slug === k.slug) ? k.slug : null }));
  return <>
    <Monte><h1><Palavras t="Elegância com" /><i className="sobe" style={{ '--n': 2 } as React.CSSProperties}><span>propósito</span><svg viewBox="0 0 400 26" aria-hidden="true" preserveAspectRatio="none"><path d="M4 16C60 4 118 24 182 13s120-9 214-1" pathLength={1} /></svg></i></h1>
      <p>Moda cristã feminina, do casual ao elegante. Escolha, pague e receba sem esperar atendimento.</p>
      <div className="acoes"><a className="bt claro" href="#pecas">Ver as peças</a>{kit && <a className="bt linha" href="#kit">Montar um kit</a>}</div></Monte>
    <Fita textos={['Elegância com propósito', 'Moda cristã', 'Santa Maria, RS', 'Do casual ao elegante']} />
    <section className="faixa vitrine" id="pecas"><div className="dentro">{v ? <Vitrine pecas={v.pecas} /> : <><h2>Peças na <i>arara</i></h2><p style={{ marginTop: 16 }}>A vitrine está fora do ar por alguns instantes. Atualize a página ou fale com a gente no <a href={LOJA.whatsapp}>WhatsApp</a>.</p></>}</div></section>
    <Passarela looks={looks} whatsapp={LOJA.whatsapp} />
    {kit && <section className="faixa kit" id="kit"><MontarKit kit={kit} /></section>}
    <section className="faixa presente"><div className="dentro"><div className="texto" data-surge><h2>Presente que <i>veste bem</i></h2><p>Com o cartão presente Moriah, quem você ama escolhe a peça. Peça o seu pelo WhatsApp.</p><a className="bt" href={LOJA.whatsapp}>Pedir pelo WhatsApp</a></div>
      <div className="pilha"><Image className="sac" src="/fotos/sacola.webp" alt="Sacola kraft da Moriah com laço de cetim vinho" width={1500} height={1099} quality={88} sizes="(max-width:760px) 92vw, 640px" /><Image className="car" src="/fotos/cartao-presente.webp" alt="Cartão presente Moriah em envelope verde" width={1500} height={2000} quality={88} sizes="(max-width:760px) 46vw, 300px" /></div></div></section>
    {eles.length > 0 && <section className="faixa eles" id="eles"><div className="dentro"><div className="pilha"><Image className="sac" src="/fotos/polo-mormaii-cores.webp" alt="Polos Mormaii em marinho, off white e bordô" width={1500} height={1410} quality={88} sizes="(max-width:760px) 92vw, 560px" /><Image className="car" src="/fotos/polo-mormaii.webp" alt="Polos Mormaii dobradas, com etiqueta" width={1500} height={1439} quality={88} sizes="(max-width:760px) 46vw, 300px" /></div>
      <div className="texto" data-surge><h2>Para <i>eles</i></h2><p>Polos e camisetas para o dia a dia, a partir de {brl(Math.min(...eles.map(p => p.preco)))}.</p><VerCategoria categoria="Para eles">Ver peças masculinas</VerCategoria></div></div></section>}
    <Fita inverso textos={['Compre no site', 'Retire na loja', 'Pix ou cartão', 'Peça reservada enquanto você paga']} />
    <section className="visita" id="visita"><div className="janela"><Image src="/fotos/manequins.webp" alt="Vestidos em manequins na loja, com as araras douradas ao fundo" fill quality={88} sizes="100vw" /></div><div className="texto" data-surge><h2>A loja também está de <i>portas abertas</i></h2><p>Compre pelo site e retire em Santa Maria, ou passe para provar com calma. Se ficar dúvida de tamanho, a gente responde no WhatsApp.</p><div className="acoes"><a className="bt claro" href={LOJA.whatsapp}>Falar no WhatsApp</a><a className="bt linha" href={LOJA.instagram}>Ver o Instagram</a></div></div></section>
  </>;
}
