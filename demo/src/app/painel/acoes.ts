import { mover, mudarPedido } from '@/lib/demo';
export type Resultado = { ok: true; id?: string } | { ok: false; erro: string };
const PROXIMO: Record<string, string> = { pago: 'separado', separado: 'enviado', enviado: 'entregue' }, mudou: Resultado = { ok: false, erro: 'A situação já tinha mudado.' };
export async function moverEstoque(variacao: string, delta: number, motivo: 'venda_balcao' | 'reposicao' | 'ajuste'): Promise<Resultado> { return mover(variacao, delta, motivo) ? { ok: true } : { ok: false, erro: 'Não dá: a peça que resta está reservada para um pedido do site em pagamento.' }; }
export async function avancarPedido(id: string, atual: string): Promise<Resultado> { return mudarPedido(id, [atual], PROXIMO[atual]) ? { ok: true } : mudou; }
export async function cancelarPedido(id: string, devolver: boolean): Promise<Resultado> { return mudarPedido(id, ['pago', 'separado', 'enviado', 'entregue'], 'cancelado', devolver) ? { ok: true } : mudou; }
