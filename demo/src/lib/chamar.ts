// Responde à sacola no próprio navegador, com as mesmas regras e mensagens da loja.
import { errosPorCampo, esquemaCliente, esquemaEndereco } from './cliente';
import { alterar, comEstoque, reservar } from './demo';
import { conferir, esquemaSacola } from './sacola';
import { ENTREGAS, PECAS, kitsDe } from './vitrine';
type Corpo = { itens: unknown; cliente?: unknown; endereco?: unknown; entrega?: string };
const erro = (status: number, mensagem: string, extra = {}) => Response.json({ erro: mensagem, ...extra }, { status });
export async function chamar(rota: '/api/sacola' | '/api/pedidos', entrada: unknown): Promise<Response> {
  const corpo = entrada as Corpo, itens = esquemaSacola.safeParse(corpo.itens); if (!itens.success) return erro(400, 'Sacola inválida.');
  const pecas = alterar(e => PECAS.map(p => comEstoque(p, e))), c = conferir(itens.data, pecas, kitsDe(pecas));
  if (rota === '/api/sacola') return Response.json({ ...c, entregas: ENTREGAS });
  const entrega = ENTREGAS.find(e => e.id === corpo.entrega); if (!entrega) return erro(409, 'Essa forma de entrega não está disponível.', { mudou: true });
  const cliente = esquemaCliente.safeParse(corpo.cliente), endereco = entrega.id === 'retirada' ? null : esquemaEndereco.safeParse(corpo.endereco);
  if (!cliente.success || (endereco && !endereco.success)) return erro(422, 'Confira os campos marcados.', { campos: { ...(cliente.success ? {} : errosPorCampo(cliente.error)), ...(endereco && !endereco.success ? errosPorCampo(endereco.error) : {}) } });
  if (c.avisos.length || !c.itens.length) return erro(409, c.avisos.join(' ') || 'A sacola está vazia.', { mudou: true });
  const id = reservar(c.itens, c.linhas, { cliente: cliente.data, entrega: entrega.id, entregaNome: entrega.nome, frete: entrega.preco, total: c.subtotal + entrega.preco, endereco: endereco?.data ?? null });
  return Response.json({ id, pagar: `/pagamento-simulado?id=${id}` });
}
