import { Marcador } from '@/componentes/Marcador';
import { LOJA } from '@/lib/loja';
export const metadata = { title: 'Contato' };
export default function Contato() { return <section className="faixa"><div className="dentro"><div className="texto-longo"><h1>Fale com a <i>Moriah</i></h1>
  <p><a className="bt" href={LOJA.whatsapp}>Chamar no WhatsApp</a></p>
  <ul className="baixa">{([['Endereço', LOJA.endereco, 'endereço'], ['Horário', LOJA.horario, 'horário'], ['Telefone', LOJA.telefone, 'telefone'], ['E-mail', LOJA.email, 'e-mail'], ['Prazo de entrega', LOJA.prazoEntrega, 'prazo de entrega'], ['CNPJ', LOJA.cnpj, 'CNPJ']] as const).map(([r, v, f]) => <li key={r}><span>{r}</span><span><Marcador valor={v} falta={f} /></span></li>)}</ul>
</div></div></section>; }
