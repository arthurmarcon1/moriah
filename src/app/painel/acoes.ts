'use server';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { z } from 'zod';
import { enviarAvisos, registrarAviso } from '@/lib/avisos';
import { ErroBanco, bancoServidor, comNovaTentativa, dados } from '@/lib/banco';
import { CATEGORIAS } from '@/lib/loja';
import { autorizado, exigirPainel, sessaoPainel } from '@/lib/painel';
import { dentroDoLimite } from '@/lib/pedidos';
import { renovarVitrine } from '@/lib/vitrine';

export type Resultado = { ok: true; id?: string } | { ok: false; erro: string };
const falha = (e: unknown): Resultado => { console.error('Falha no painel', e instanceof Error ? e.message : e); return { ok: false, erro: 'Não deu certo agora. Tente de novo.' }; };
const pronto = (id?: string): Resultado => { renovarVitrine(); revalidatePath('/painel', 'layout'); return { ok: true, id }; };
const uuid = z.uuid();

export async function entrar(_: string | null, f: FormData): Promise<string | null> {
  const email = String(f.get('email') ?? '').trim(), password = String(f.get('senha') ?? '');
  if (!await dentroDoLimite(new Request('http://x', { headers: await headers() }), 'entrar', 10, 15)) return 'Muitas tentativas. Espere 15 minutos.';
  const s = await sessaoPainel(), { data, error } = await s.auth.signInWithPassword({ email, password });
  if (error || !autorizado(data.user?.email)) { if (!error) await s.auth.signOut(); return 'E-mail ou senha não conferem.'; }
  redirect('/painel');
}
export async function sair() { await (await sessaoPainel()).auth.signOut(); redirect('/painel/entrar'); }

export async function moverEstoque(variacao: string, delta: number, motivo: 'venda_balcao' | 'reposicao' | 'ajuste'): Promise<Resultado> {
  await exigirPainel();
  const e = z.object({ variacao: uuid, delta: z.number().int().min(-500).max(500).refine(n => n !== 0), motivo: z.enum(['venda_balcao', 'reposicao', 'ajuste']) }).safeParse({ variacao, delta, motivo });
  if (!e.success) return { ok: false, erro: 'Quantidade inválida.' };
  try { await comNovaTentativa(() => bancoServidor().rpc('mover_estoque', { p_variacao: variacao, p_delta: delta, p_motivo: motivo })); return pronto(); }
  catch (x) { return x instanceof ErroBanco && x.message.includes('SEM_ESTOQUE') ? { ok: false, erro: 'Não dá: a peça que resta está reservada para um pedido do site em pagamento.' } : falha(x); }
}

const PROXIMO: Record<string, string> = { pago: 'separado', separado: 'enviado', enviado: 'entregue' };
export async function avancarPedido(id: string, atual: string): Promise<Resultado> {
  await exigirPainel();
  if (!uuid.safeParse(id).success || !PROXIMO[atual]) return { ok: false, erro: 'Pedido inválido.' };
  try {
    // Só muda se ninguém mudou antes.
    const r = dados(await bancoServidor().from('pedidos').update({ status: PROXIMO[atual] }).eq('id', id).eq('status', atual).select('id'));
    if (!r.length) return { ok: false, erro: 'A situação já tinha mudado. Atualizamos a tela.' };
    if (PROXIMO[atual] === 'enviado') { await registrarAviso(id, 'enviado').catch(falha); after(() => enviarAvisos(id).catch(falha)); }
    return pronto(id);
  } catch (e) { return falha(e); }
}
/** Cancela um pedido pago. O dinheiro é devolvido por fora, no painel do meio de pagamento. */
export async function cancelarPedido(id: string, devolver: boolean): Promise<Resultado> {
  await exigirPainel();
  if (!uuid.safeParse(id).success) return { ok: false, erro: 'Pedido inválido.' };
  try {
    const db = bancoServidor(), antes = dados(await db.from('pedidos').select('status').eq('id', id).single()).status;
    if (!['pago', 'separado', 'enviado', 'entregue', 'pago_sem_estoque'].includes(antes)) return { ok: false, erro: 'Este pedido não pode ser cancelado aqui.' };
    const r = dados(await db.from('pedidos').update({ status: 'cancelado' }).eq('id', id).eq('status', antes).select('pedido_itens(variacao_id,qtd,descricao)'));
    if (!r.length) return { ok: false, erro: 'A situação já tinha mudado. Atualizamos a tela.' };
    const falhou: string[] = [];
    if (devolver && antes !== 'pago_sem_estoque') for (const i of r[0].pedido_itens)
      await comNovaTentativa(() => db.rpc('mover_estoque', { p_variacao: i.variacao_id, p_delta: i.qtd, p_motivo: 'devolucao' })).catch(e => { falha(e); falhou.push(i.descricao); });
    pronto();
    return falhou.length ? { ok: false, erro: `Cancelado, mas reponha à mão no estoque: ${falhou.join(', ')}.` } : { ok: true };
  } catch (e) { return falha(e); }
}

const esquemaPeca = z.object({ nome: z.string().trim().min(3, 'Informe o nome.').max(90), categoria: z.enum(CATEGORIAS as [string, ...string[]]), descricao: z.string().trim().max(600), preco: z.number().int().min(100, 'Informe o preço.').max(10_000_00, 'Confira o preço.') });
const esquemaGrade = z.array(z.object({ tamanho: z.string().trim().min(1).max(12), cor: z.string().trim().max(30).default(''), qtd: z.number().int().min(0).max(500) })).max(40);
const erroZod = (e: z.ZodError): Resultado => ({ ok: false, erro: e.issues[0]?.message ?? 'Confira os campos.' });
const paraSlug = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'peca';

async function porTamanhos(produto: string, grade: z.infer<typeof esquemaGrade>) {
  const db = bancoServidor();
  for (const g of grade) {
    const { id } = dados(await db.from('variacoes').insert({ produto_id: produto, tamanho: g.tamanho, cor: g.cor }).select('id').single());
    if (g.qtd) await comNovaTentativa(() => db.rpc('mover_estoque', { p_variacao: id, p_delta: g.qtd, p_motivo: 'reposicao' }));
  }
}
export async function criarPeca(entrada: unknown, grade: unknown): Promise<Resultado> {
  await exigirPainel();
  const p = esquemaPeca.safeParse(entrada), g = esquemaGrade.min(1, 'Escolha os tamanhos.').safeParse(grade);
  if (!p.success) return erroZod(p.error); if (!g.success) return erroZod(g.error);
  try {
    const db = bancoServidor(), base = paraSlug(p.data.nome), { preco, ...resto } = p.data;
    for (let n = 1; n < 30; n++) {
      const { data, error } = await db.from('produtos').insert({ ...resto, preco_centavos: preco, slug: n > 1 ? `${base}-${n}` : base }).select('id').single();
      if (error?.code === '23505') continue;
      const { id } = dados({ data, error });
      await porTamanhos(id, g.data);
      return pronto(id);
    }
    return { ok: false, erro: 'Já existem muitas peças com esse nome.' };
  } catch (e) { return falha(e); }
}
export async function salvarPeca(id: string, entrada: unknown, precoConfirmado: boolean): Promise<Resultado> {
  await exigirPainel();
  const p = esquemaPeca.safeParse(entrada); if (!uuid.safeParse(id).success) return { ok: false, erro: 'Peça inválida.' }; if (!p.success) return erroZod(p.error);
  try { const { preco, ...resto } = p.data; dados(await bancoServidor().from('produtos').update({ ...resto, preco_centavos: preco, ...(precoConfirmado ? { preco_exemplo: false } : {}) }).eq('id', id).select('id').single()); return pronto(id); } catch (e) { return falha(e); }
}
export async function ativarPeca(id: string, ativo: boolean): Promise<Resultado> {
  await exigirPainel(); if (!uuid.safeParse(id).success) return { ok: false, erro: 'Peça inválida.' };
  try {
    const db = bancoServidor(), p = dados(await db.from('produtos').select('preco_exemplo,fotos(id),variacoes(id)').eq('id', id).single());
    if (ativo && p.preco_exemplo) return { ok: false, erro: 'Confirme o preço antes de colocar na vitrine.' };
    if (ativo && !p.fotos.length) return { ok: false, erro: 'Coloque uma foto antes.' };
    if (ativo && !p.variacoes.length) return { ok: false, erro: 'Coloque um tamanho antes.' };
    dados(await db.from('produtos').update({ ativo }).eq('id', id).select('id').single()); return pronto(id);
  } catch (e) { return falha(e); }
}
export async function adicionarTamanho(id: string, entrada: unknown): Promise<Resultado> {
  await exigirPainel(); const g = esquemaGrade.safeParse([entrada]); if (!uuid.safeParse(id).success || !g.success) return { ok: false, erro: 'Confira o tamanho e a quantidade.' };
  try { await porTamanhos(id, g.data); return pronto(id); } catch (e) { return e instanceof ErroBanco && e.codigo === '23505' ? { ok: false, erro: 'Esse tamanho já existe.' } : falha(e); }
}
export async function moverFoto(produto: string, foto: string, passo: -1 | 1): Promise<Resultado> {
  await exigirPainel(); if (!uuid.safeParse(produto).success || !uuid.safeParse(foto).success) return { ok: false, erro: 'Foto inválida.' };
  try {
    const db = bancoServidor(), l = dados(await db.from('fotos').select('id').eq('produto_id', produto).order('ordem').order('id')), de = l.findIndex(f => f.id === foto), para = de + (passo < 0 ? -1 : 1);
    if (de < 0 || para < 0 || para >= l.length) return pronto();
    [l[de], l[para]] = [l[para], l[de]];
    for (const [ordem, f] of l.entries()) dados(await db.from('fotos').update({ ordem }).eq('id', f.id).select('id'));
    return pronto();
  } catch (e) { return falha(e); }
}
export async function apagarFoto(produto: string, foto: string): Promise<Resultado> {
  await exigirPainel(); if (!uuid.safeParse(produto).success || !uuid.safeParse(foto).success) return { ok: false, erro: 'Foto inválida.' };
  try {
    const db = bancoServidor(), p = dados(await db.from('produtos').select('ativo,fotos(id)').eq('id', produto).single());
    if (p.ativo && p.fotos.length < 2) return { ok: false, erro: 'Peça na vitrine precisa de uma foto. Envie outra antes de apagar esta.' };
    const [f] = dados(await db.from('fotos').delete().eq('id', foto).eq('produto_id', produto).select('caminho'));
    if (f && !f.caminho.startsWith('/')) await db.storage.from('pecas').remove([f.caminho]);
    return pronto();
  } catch (e) { return falha(e); }
}
