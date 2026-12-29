import { FormEntrar } from '@/componentes/painel/FormEntrar';
export const metadata = { title: 'Entrar no painel', robots: { index: false } };
export default function Entrar() { return <main className="faixa"><div className="entrar"><p className="marca" style={{ marginBottom: 28 }}>MORIAH</p><h1>Painel da <i>loja</i></h1><FormEntrar /></div></main>; }
