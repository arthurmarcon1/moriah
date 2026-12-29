import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { CartaoPeca } from '@/componentes/CartaoPeca';
import { Ficha } from '@/componentes/Ficha';
import { brl, urlSite } from '@/lib/loja';
import { pecaAgora, vitrine } from '@/lib/vitrine';

const buscar = cache(pecaAgora);
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await buscar((await params).slug);
  if (!p) return { title: 'Peça não encontrada' };
  const description = `${p.descricao} ${brl(p.preco)}.`.trim();
  return { title: p.nome, description, alternates: { canonical: `/peca/${p.slug}` }, openGraph: { title: p.nome, description, images: p.fotos[0] ? [p.fotos[0].src] : undefined } };
}
export default async function PaginaPeca({ params }: Props) {
  const p = await buscar((await params).slug); if (!p) notFound();
  const outras = (await vitrine().then(v => v.pecas, () => [])).filter(x => x.id !== p.id && x.tamanhos.some(t => t.livre > 0)).sort((a, b) => Number(b.categoria === p.categoria) - Number(a.categoria === p.categoria)).slice(0, 4);
  const abs = (s: string) => new URL(s, urlSite()).href;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.nome, description: p.descricao, image: p.fotos.map(f => abs(f.src)), category: p.categoria, offers: { '@type': 'Offer', url: abs(`/peca/${p.slug}`), priceCurrency: 'BRL', price: (p.preco / 100).toFixed(2), availability: `https://schema.org/${p.tamanhos.some(t => t.livre > 0) ? 'InStock' : 'OutOfStock'}` } };
  return <section className="faixa" style={{ paddingTop: 20 }}><div className="pagina">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <nav className="migalha" aria-label="Você está em"><Link href={`/?categoria=${encodeURIComponent(p.categoria)}#pecas`}>← {p.categoria}</Link></nav>
    <Ficha peca={p} />
    {outras.length > 0 && <div className="tambem"><h2 data-surge>Na mesma <i>arara</i></h2><div className="grade arara">{outras.map((x, n) => <CartaoPeca key={x.id} peca={x} n={n} />)}</div></div>}</div></section>;
}
