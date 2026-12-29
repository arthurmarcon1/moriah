import { Suspense } from 'react';
import { VerPedido } from '@/componentes/PedidoDemo';
export const metadata = { title: 'Seu pedido' };
export default function Pagina() { return <section className="faixa"><Suspense><VerPedido /></Suspense></section>; }
