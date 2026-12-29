import Link from 'next/link';
import { Barra } from '@/componentes/painel/Barra';
import { exigirPainel } from '@/lib/painel';
import { sair } from '../acoes';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Painel da loja', robots: { index: false } };
export default async function Painel({ children }: { children: React.ReactNode }) {
  await exigirPainel();
  return <main className="faixa painel"><div className="dentro"><div className="cab" style={{ marginBottom: 0 }}><h1>Painel da <i>loja</i></h1><div style={{ display: 'flex', gap: 18, alignItems: 'center' }}><Link href="/" className="txt" style={{ display: 'inline-flex', alignItems: 'center' }}>Ver a loja</Link><form action={sair}><button className="txt">Sair</button></form></div></div><Barra />{children}</div></main>;
}
