import Link from 'next/link';
import { Marcador } from '@/componentes/Marcador';
import { Movimento } from '@/componentes/Movimento';
import { BotaoSacola, ProvedorSacola } from '@/componentes/Sacola';
import { LOJA } from '@/lib/loja';
import { modoSimulado } from '@/lib/pagamento';

export const dynamic = 'force-dynamic';
const Marca = () => <Link className="marca" href="/">MORIAH<small>ELEGÂNCIA COM PROPÓSITO</small></Link>;
export default function Loja({ children }: { children: React.ReactNode }) {
  return <ProvedorSacola><Movimento />
    <a className="pular" href="#conteudo">Pular para o conteúdo</a>
    {modoSimulado() && <div className="aviso">Loja em teste: nenhuma compra é cobrada.</div>}
    <header className="topo"><div className="dentro"><Marca />
      <nav aria-label="Principal"><Link href="/#pecas">Peças</Link><Link href="/#looks">Looks</Link><Link href="/#kit">Monte seu kit</Link><Link href="/#eles">Para eles</Link><Link href="/#visita">A loja</Link><Link href="/contato">Contato</Link></nav>
      <BotaoSacola /></div></header>
    <main id="conteudo">{children}</main>
    <footer className="faixa"><div className="dentro"><Link className="letreiro" href="/" aria-label="Moriah, elegância com propósito" data-surge>{[...'MORIAH'].map((l, n) => <span key={n} style={{ '--n': n } as React.CSSProperties}><span>{l}</span></span>)}</Link>
      <nav aria-label="Rodapé"><a href={LOJA.instagram}>Instagram</a><a href={LOJA.whatsapp}>WhatsApp</a><Link href="/trocas">Trocas e devoluções</Link><Link href="/privacidade">Privacidade</Link><Link href="/contato">Contato</Link></nav>
      <p className="nota">Moda cristã feminina, {LOJA.cidade}. <Marcador valor={LOJA.razaoSocial} falta="razão social" /> <Marcador valor={LOJA.cnpj} falta="CNPJ" /> <Marcador valor={LOJA.endereco} falta="endereço" /></p></div></footer>
  </ProvedorSacola>;
}
