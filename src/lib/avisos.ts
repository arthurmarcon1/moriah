import 'server-only';
import { bancoServidor, dados } from './banco';
import { LOJA, brl, urlSite } from './loja';
import type { Endereco } from './cliente';

export type TipoAviso = 'confirmacao' | 'venda_nova' | 'enviado' | 'sem_estoque' | 'pagamento_duplicado' | 'valor_divergente';
const paraLoja = (t: string) => !['confirmacao', 'enviado'].includes(t);
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const linhaEndereco = (e: Endereco) => `${e.rua}, ${e.numero}${e.complemento ? `, ${e.complemento}` : ''}, ${e.bairro}, ${e.cidade}/${e.uf}, CEP ${e.cep}`;

/** Registra o aviso. A restrição (pedido_id, tipo) garante um só, mesmo com webhook repetido. */
export async function registrarAviso(pedidoId: string, tipo: TipoAviso, detalhe = '') {
  dados(await bancoServidor().from('avisos').upsert({ pedido_id: pedidoId, tipo, detalhe }, { onConflict: 'pedido_id,tipo', ignoreDuplicates: true }).select('id'));
}

type PedidoAviso = { id: string; numero: number; cliente_nome: string; cliente_email: string; cliente_telefone: string | null; entrega_id: string; endereco: unknown; total_centavos: number; entregas: { nome: string } | null; pedido_itens: { descricao: string; qtd: number }[] };
export function montarEmail(tipo: TipoAviso, p: PedidoAviso, detalhe: string) {
  const nome = p.cliente_nome.split(' ')[0], retirada = p.entrega_id === 'retirada';
  const [assunto, intro] = ({
    confirmacao: [`Pedido ${p.numero} confirmado`, `${nome}, recebemos o seu pagamento. As peças já estão separadas para você no estoque.`],
    enviado: [retirada ? `Pedido ${p.numero} pronto para retirada` : `Pedido ${p.numero} enviado`, retirada ? `${nome}, seu pedido está pronto. É só passar na loja e informar o número ${p.numero}.` : `${nome}, seu pedido saiu para entrega.`],
    venda_nova: [`Venda nova: pedido ${p.numero}, ${brl(p.total_centavos)}`, 'O estoque já baixou. Separe as peças abaixo.'],
    sem_estoque: [`ATENÇÃO: pedido ${p.numero} pago sem estoque`, 'O pagamento chegou depois do prazo e a peça já tinha saído. Devolva o dinheiro ou combine uma troca com a cliente.'],
    pagamento_duplicado: [`ATENÇÃO: pedido ${p.numero} pago duas vezes`, 'Chegou um segundo pagamento para o mesmo pedido. Confira no Mercado Pago e devolva o valor excedente.'],
    valor_divergente: [`ATENÇÃO: valor diferente no pedido ${p.numero}`, 'O valor pago é menor que o total, então o pedido não foi confirmado. Confira no Mercado Pago.'],
  } satisfies Record<TipoAviso, [string, string]>)[tipo];
  const linhas = [
    ...p.pedido_itens.map(i => `${i.qtd} x ${i.descricao}`), `Total: ${brl(p.total_centavos)}`, `Entrega: ${p.entregas?.nome ?? ''}`,
    ...(p.endereco ? [linhaEndereco(p.endereco as Endereco)] : []),
    ...(paraLoja(tipo) ? [`Cliente: ${p.cliente_nome}, ${p.cliente_telefone ?? ''}, ${p.cliente_email}`] : []),
    ...(detalhe ? [detalhe] : []),
  ];
  const link = paraLoja(tipo) ? `${urlSite()}/painel/pedidos` : `${urlSite()}/pedido/${p.id}`, rodape = `Dúvidas? Fale com a Moriah no WhatsApp: ${LOJA.whatsapp}`;
  return {
    assunto, texto: [intro, '', ...linhas, '', link, '', rodape].join('\n'),
    html: `<div style="background:#f6f1eb;padding:28px 16px;font-family:Montserrat,Arial,sans-serif;color:#2a2711"><div style="max-width:520px;margin:auto"><p style="font:28px Georgia,serif;color:#423d17;letter-spacing:.06em;margin:0 0 20px">MORIAH</p><h1 style="font:400 26px Georgia,serif;margin:0 0 12px">${esc(assunto)}</h1><p>${esc(intro)}</p><ul style="list-style:none;padding:0">${linhas.map(l => `<li style="padding:9px 0;border-bottom:1px solid #ddd4c4">${esc(l)}</li>`).join('')}</ul><p><a href="${link}" style="display:inline-block;background:#423d17;color:#f3e3c0;padding:14px 22px;border-radius:6px;text-decoration:none">Ver pedido</a></p><p style="font-size:13px;color:#635f4a">${esc(rodape)}</p></div></div>`,
  };
}

/** Envia o que está na fila. Falha não afeta o pedido: fica registrada e volta mais tarde. */
export async function enviarAvisos(pedidoId?: string) {
  const db = bancoServidor(), chave = process.env.RESEND_API_KEY, de = process.env.EMAIL_REMETENTE;
  if (!chave || !de) return { enviados: 0, falhas: 0, configurado: false };
  const agora = new Date().toISOString();
  let busca = db.from('avisos').select('id,tentativas').is('enviado_em', null).lt('tentativas', 8).lte('proxima_em', agora).limit(20);
  if (pedidoId) busca = busca.eq('pedido_id', pedidoId);
  let enviados = 0, falhas = 0;
  for (const a of dados(await busca)) {
    // Quem conseguir mudar "tentativas" fica com o envio; outra execução ao mesmo tempo não repete.
    const espera = new Date(Date.now() + 5 * 60e3 * 2 ** a.tentativas).toISOString();
    const [meu] = dados(await db.from('avisos').update({ tentativas: a.tentativas + 1, proxima_em: espera }).eq('id', a.id).eq('tentativas', a.tentativas).is('enviado_em', null)
      .select('id,tipo,detalhe,pedidos(id,numero,cliente_nome,cliente_email,cliente_telefone,entrega_id,endereco,total_centavos,entregas(nome),pedido_itens(descricao,qtd))'));
    if (!meu?.pedidos) continue;
    let erro: string | null = null;
    try {
      const para = paraLoja(meu.tipo) ? process.env.EMAIL_LOJA : meu.pedidos.cliente_email;
      if (!para) throw new Error('EMAIL_LOJA não configurado');
      const m = montarEmail(meu.tipo as TipoAviso, meu.pedidos, meu.detalhe);
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json', 'idempotency-key': meu.id }, body: JSON.stringify({ from: de, to: [para], subject: m.assunto, html: m.html, text: m.texto }) });
      if (!r.ok) throw new Error(`Resend respondeu ${r.status}`);
    } catch (e) { erro = e instanceof Error ? e.message : 'falha'; }
    if (erro) { falhas++; console.error('Aviso não enviado', { aviso: meu.id, erro }); } else enviados++;
    await db.from('avisos').update(erro ? { erro } : { enviado_em: new Date().toISOString(), erro: null }).eq('id', meu.id);
  }
  return { enviados, falhas, configurado: true };
}
