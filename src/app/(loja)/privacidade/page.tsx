import { Marcador } from '@/componentes/Marcador';
import { LOJA } from '@/lib/loja';
export const metadata = { title: 'Privacidade' };
export default function Privacidade() { return <section className="faixa"><div className="dentro"><div className="texto-longo"><h1>Seus dados, <i>com cuidado</i></h1>
  <p><Marcador valor={null} falta="aprovação deste texto" /></p>
  <h2>O que pedimos</h2><p>Nome, e-mail, telefone e, se houver entrega, endereço. Usamos esses dados para cobrar, entregar e avisar sobre o seu pedido.</p>
  <h2>Pagamento</h2><p>O pagamento acontece na página do meio de pagamento. A loja não recebe nem guarda os dados do seu cartão.</p>
  <h2>Com quem compartilhamos</h2><p>Com os serviços que fazem a loja funcionar: hospedagem do site, banco de dados, meio de pagamento, envio de e-mail e transporte.</p>
  <h2>No seu navegador</h2><p>A sacola fica guardada no seu aparelho. O site não usa cookies de propaganda.</p>
  <h2>Seus direitos</h2><p>Você pode pedir para ver, corrigir ou apagar seus dados. Contato: <Marcador valor={LOJA.email} falta="e-mail" /></p>
</div></div></section>; }
