import Link from 'next/link';
import { Barra } from '@/componentes/painel/Barra';
import { Recomecar } from '@/componentes/painel/Demo';
export const metadata = { title: 'Painel da loja' };
export default function Painel({ children }: { children: React.ReactNode }) {
  return <><div className="aviso">Demonstração: na loja pronta, o painel pede e-mail e senha.</div><main className="faixa painel"><div className="dentro"><div className="cab" style={{ marginBottom: 0 }}><h1>Painel da <i>loja</i></h1><div style={{ display: 'flex', gap: 18, alignItems: 'center' }}><Link href="/" className="txt" style={{ display: 'inline-flex', alignItems: 'center' }}>Ver a loja</Link><Recomecar /></div></div><Barra />{children}</div></main></>;
}
