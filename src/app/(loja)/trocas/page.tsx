import { Marcador } from '@/componentes/Marcador';
import { LOJA } from '@/lib/loja';
export const metadata = { title: 'Trocas e devoluções' };
export default function Trocas() { return <section className="faixa"><div className="dentro"><div className="texto-longo"><h1>Trocas e <i>devoluções</i></h1>
  <h2>Desistência em até 7 dias</h2><p>Na compra pelo site, você pode desistir em até 7 dias corridos depois de receber a peça, sem precisar explicar o motivo. O valor pago é devolvido, incluindo a entrega. É um direito do artigo 49 do Código de Defesa do Consumidor.</p>
  <h2>Como pedir</h2><p>Fale com a loja pelo <a href={LOJA.whatsapp}>WhatsApp</a> e informe o número do pedido.</p>
  <h2>Troca de tamanho e peça com defeito</h2><p><Marcador valor={LOJA.regrasTroca} falta="regras e prazo de troca" /></p>
</div></div></section>; }
