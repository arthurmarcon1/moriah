import { notFound, redirect } from 'next/navigation';
import { urlSite } from '@/lib/loja';
import { modoSimulado } from '@/lib/pagamento';
import { assinar } from '@/lib/pagamento/simulado';
export const metadata = { title: 'Pagamento de teste', robots: { index: false } };
export default async function Simulado({ params }: { params: Promise<{ id: string }> }) {
  if (!modoSimulado()) notFound();
  const { id } = await params;
  async function aprovar() {
    'use server';
    if (!modoSimulado()) notFound();
    const pg = `simulado-${id}`;
    // Percorre o mesmo caminho do provedor real: aviso assinado chegando no webhook.
    await fetch(`${urlSite()}/api/pagamento/aviso?type=payment&data.id=${pg}`, { method: 'POST', headers: { 'x-signature': assinar(pg) } });
    redirect(`/pedido/${id}`);
  }
  return <section className="faixa"><div className="pedido"><h1>Pagamento <i>de teste</i></h1><p>Aqui abre a página do Mercado Pago, com Pix e cartão, quando as credenciais forem configuradas.</p><div className="pix">Nenhum valor é cobrado</div><form action={aprovar}><button className="bt cheio">Simular pagamento aprovado</button></form></div></section>;
}
