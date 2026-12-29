import { z } from 'zod';
import { ErroBanco } from '@/lib/banco';
import { errosPorCampo, esquemaCliente, esquemaEndereco } from '@/lib/cliente';
import { criarPedido, dentroDoLimite, linkPagamento } from '@/lib/pedidos';
import { conferir, esquemaSacola } from '@/lib/sacola';
import { entregas, kitsAgora, pecasAgora } from '@/lib/vitrine';

// totalVisto só serve para avisar se o preço mudou. O valor cobrado sai sempre do banco.
const esquema = z.object({ itens: esquemaSacola.min(1), cliente: z.unknown().optional(), entrega: z.string().max(40), endereco: z.unknown().optional(), totalVisto: z.number().int() });
const erro = (status: number, mensagem: string, extra = {}) => Response.json({ erro: mensagem, ...extra }, { status });

export async function POST(req: Request) {
  const corpo = esquema.safeParse(await req.json().catch(() => null));
  if (!corpo.success) return erro(400, 'Confira a sacola e tente de novo.');
  const { itens, entrega, totalVisto } = corpo.data, cliente = esquemaCliente.safeParse(corpo.data.cliente);
  const endereco = entrega === 'retirada' ? null : esquemaEndereco.safeParse(corpo.data.endereco);
  if (!cliente.success || (endereco && !endereco.success))
    return erro(422, 'Confira os campos marcados.', { campos: { ...(cliente.success ? {} : errosPorCampo(cliente.error)), ...(endereco && !endereco.success ? errosPorCampo(endereco.error) : {}) } });
  try {
    if (!await dentroDoLimite(req, 'pedido', 6, 30)) return erro(429, 'Muitos pedidos seguidos. Espere alguns minutos e tente de novo.');
    const [pecas, opcoes] = await Promise.all([pecasAgora(), entregas()]), escolhida = opcoes.find(e => e.id === entrega);
    if (!escolhida) return erro(409, 'Essa forma de entrega não está disponível.', { mudou: true });
    const c = conferir(itens, pecas, await kitsAgora(pecas));
    if (c.avisos.length) return erro(409, c.avisos.join(' '), { mudou: true });
    if (c.subtotal + escolhida.preco !== totalVisto) return erro(409, 'O preço mudou. Confira o novo total antes de pagar.', { mudou: true });
    const id = await criarPedido(c.itens, cliente.data, entrega, endereco?.data ?? null);
    // Se o provedor falhar, o pedido continua reservado e a página do pedido oferece "Pagar agora".
    const pagar = await linkPagamento(id).catch(e => { console.error('Falha ao criar cobrança', { pedido: id, erro: e instanceof Error ? e.message : 'desconhecido' }); return null; });
    return Response.json({ id, pagar });
  } catch (e) {
    const m = e instanceof ErroBanco ? e.message : '';
    if (m.startsWith('SEM_ESTOQUE:')) return erro(409, `${m.slice(12)} acabou de sair. O resto da sacola continua com você.`, { mudou: true });
    if (/PRODUTO_INVALIDO|KIT_INVALIDO|ENTREGA_INVALIDA/.test(m)) return erro(409, 'Algo mudou na sua sacola. Confira antes de continuar.', { mudou: true });
    console.error('Falha ao criar pedido', e instanceof Error ? e.message : e);
    return erro(503, 'Não conseguimos fechar o pedido agora. Nada foi cobrado. Tente de novo.');
  }
}
