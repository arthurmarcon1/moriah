import { Suspense } from 'react';
import { Pagamento } from '@/componentes/PedidoDemo';
export const metadata = { title: 'Pagamento de demonstração' };
export default function Pagina() { return <section className="faixa"><Suspense><Pagamento /></Suspense></section>; }
