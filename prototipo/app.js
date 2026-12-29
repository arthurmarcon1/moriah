{
const $ = s => document.querySelector(s);
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const P = id => PRODUTOS.find(p => p.id === id);
const CHAVE = 'moriah-prototipo-1';
const inicial = () => ({
  estoque: Object.fromEntries(PRODUTOS.map(p => [p.id, { ...p.grade }])),
  sacola: [], movs: [], prox: 1003,
  pedidos: [
    { n: 1002, nome: 'Cliente exemplo B', resumo: 'Regata ribana M', total: 49.9, forma: 'Pix', entrega: 'Retirar na loja', status: 'Pago' },
    { n: 1001, nome: 'Cliente exemplo A', resumo: 'Polo Mormaii G', total: 131.9, forma: 'Cartão', entrega: 'Entrega em Santa Maria', status: 'Enviado' }
  ]
});
let E = inicial();
try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s?.estoque) E = { ...E, ...s }; } catch {}
let ui = { cat: 'Todas', busca: '', etapa: 'sacola', nome: '', email: '', entrega: 'retirada', forma: 'pix', endereco: '', kit: { saia: 'saia-midi', saiaT: '', blusa: 'regata', blusaT: '' } };
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch {} };

// partes(item): quais peças físicas saem do estoque por unidade do item
const partes = i => i.kit ? [[i.saia, i.saiaT], [i.blusa, i.blusaT]] : [[i.id, i.tam]];
const naSacola = (id, t) => E.sacola.reduce((s, i) => s + partes(i).filter(([a, b]) => a === id && b === t).length * i.qtd, 0);
const livre = (id, t) => (E.estoque[id][t] ?? 0) - naSacola(id, t);
const total = () => E.sacola.reduce((s, i) => s + i.preco * i.qtd, 0);
const totalPecas = id => Object.values(E.estoque[id]).reduce((a, b) => a + b, 0);
const foto = (n, alt = '') => `<img src="img/${n}.jpg" alt="${alt}" loading="lazy">`;
const preco = p => brl(p.preco) + (p.ex ? '*' : '');
let relogio;
const falar = t => { const f = $('#fala'); f.textContent = t; f.hidden = false; clearTimeout(relogio); relogio = setTimeout(() => f.hidden = true, 3200); };
const abrir = d => { if (!d.open) d.showModal(); };
const tams = (id, sel, nome) => `<div class="tams" role="group" aria-label="Tamanho">${Object.keys(P(id).grade).map(t => `<button type="button" data-${nome}="${t}" aria-pressed="${sel === t}" ${livre(id, t) < 1 ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;

function vitrine() {
  $('#filtros').innerHTML = ['Todas', ...CATEGORIAS].map(c => `<button data-cat="${c}" aria-pressed="${ui.cat === c}">${c}</button>`).join('');
  const q = ui.busca.trim().toLowerCase();
  const l = PRODUTOS.filter(p => (ui.cat === 'Todas' || p.cat === ui.cat) && (!q || (p.nome + ' ' + p.cat + ' ' + p.desc).toLowerCase().includes(q)));
  $('#grade').innerHTML = l.map(p => { const n = totalPecas(p.id); return `<button class="peca" data-peca="${p.id}"><span class="q">${foto(p.fotos[0], p.nome)}${p.fotos[1] ? foto(p.fotos[1]) : ''}${n === 0 ? '<span class="fim">Esgotado</span>' : n <= 4 ? '<span class="fim">Últimas peças</span>' : ''}</span><strong>${p.nome}</strong><span class="valor">${preco(p)}</span></button>`; }).join('') || '<p>Nenhuma peça encontrada. Tente outra palavra ou categoria.</p>';
}

let atual = null, tamSel = '';
function ficha() {
  const p = P(atual), n = tamSel ? livre(p.id, tamSel) : 0;
  $('#peca').innerHTML = `<button class="x" data-fechar aria-label="Fechar">×</button><div class="ficha"><div class="fotos" tabindex="0" aria-label="Fotos da peça">${p.fotos.map(f => foto(f, p.nome)).join('')}</div><div class="info"><h2>${p.nome}</h2><span class="preco">${preco(p)}</span><p>${p.desc}</p><div><b>Tamanho</b>${tams(p.id, tamSel, 'tam')}</div><p class="nota" style="min-height:1.5em">${tamSel ? (n < 1 ? 'Todas as peças deste tamanho já estão na sua sacola.' : n === 1 ? 'Última peça neste tamanho.' : n + ' peças neste tamanho.') : 'Escolha o tamanho para ver a disponibilidade.'}</p><button class="bt cheio" id="por" ${n < 1 ? 'disabled' : ''}>Colocar na sacola</button>${p.ex ? '<p class="nota">* Preço de exemplo.</p>' : ''}</div></div>`;
}

function kit() {
  const k = ui.kit;
  const grupo = (nome, campo, ids) => `<fieldset><legend>${nome}</legend><div class="op">${ids.map(i => `<label><input type="radio" name="${campo}" value="${i}" ${k[campo] === i ? 'checked' : ''}>${foto(P(i).fotos[0])}<span>${P(i).nome}</span></label>`).join('')}</div>${tams(k[campo], k[campo + 'T'], campo)}</fieldset>`;
  $('#montar').innerHTML = grupo('Escolha a saia', 'saia', KIT.saias) + grupo('Escolha a blusa', 'blusa', KIT.blusas) + `<button class="bt claro" id="porKit" ${k.saiaT && k.blusaT && livre(k.saia, k.saiaT) > 0 && livre(k.blusa, k.blusaT) > 0 ? '' : 'disabled'}>${k.saiaT && k.blusaT ? 'Colocar kit na sacola' : 'Escolha os dois tamanhos'}</button>`;
}

const nomeItem = i => i.kit ? `Kit ${P(i.saia).nome} ${i.saiaT} e ${P(i.blusa).nome} ${i.blusaT}` : `${P(i.id).nome} ${i.tam}`;
function por(item) {
  const chave = JSON.stringify(partes(item)) + !!item.kit;
  const j = E.sacola.find(i => i.chave === chave);
  if (j) j.qtd++; else E.sacola.push({ ...item, chave, qtd: 1 });
  ui.etapa = 'sacola'; salvar(); desenhar(); gaveta(); abrir($('#carrinho'));
}

let ultimo = null;
function gaveta() {
  const fr = ENTREGAS.find(e => e.id === ui.entrega).valor, x = '<button class="x" data-fechar aria-label="Fechar">×</button>';
  let h;
  if (ui.etapa === 'sacola') h = `<h2>Sua sacola</h2><div class="corpo">${E.sacola.map((i, n) => `<div class="it">${foto(i.kit ? P(i.saia).fotos[0] : P(i.id).fotos[0])}<div><strong>${nomeItem(i)}</strong><div class="passo"><button data-menos="${n}" aria-label="Diminuir">−</button><b>${i.qtd}</b><button data-mais="${n}" aria-label="Aumentar" ${partes(i).every(([a, t]) => livre(a, t) > 0) ? '' : 'disabled'}>+</button></div></div><b>${brl(i.preco * i.qtd)}</b></div>`).join('') || '<p>A sacola está vazia. Escolha uma peça e o tamanho para começar.</p>'}</div>${E.sacola.length ? `<div class="pe"><div><span>Subtotal</span><b>${brl(total())}</b></div><button class="bt cheio" data-etapa="dados">Fechar pedido</button></div>` : ''}`;
  if (ui.etapa === 'dados') h = `<h2>Fechar pedido</h2><form class="corpo" id="form"><label class="campo">Nome<input id="nome" autocomplete="name" required value="${esc(ui.nome)}"></label><label class="campo">E-mail<input id="email" type="email" autocomplete="email" required value="${esc(ui.email)}"></label><p class="sub">Entrega</p>${ENTREGAS.map(e => `<label class="esc"><input type="radio" name="entrega" value="${e.id}" ${ui.entrega === e.id ? 'checked' : ''}><span>${e.nome}<small>${e.info}</small></span><b>${e.valor ? brl(e.valor) : 'Grátis'}</b></label>`).join('')}${ui.entrega !== 'retirada' ? `<label class="campo" style="margin-top:12px">Endereço completo<input id="endereco" autocomplete="street-address" required value="${esc(ui.endereco)}"></label>` : ''}<p class="sub">Pagamento</p>${[['pix', 'Pix', 'aprovação na hora'], ['cartao', 'Cartão de crédito', 'na página segura do meio de pagamento']].map(([v, n, d]) => `<label class="esc"><input type="radio" name="forma" value="${v}" ${ui.forma === v ? 'checked' : ''}><span>${n}<small>${d}</small></span></label>`).join('')}<button class="txt" type="button" data-etapa="sacola">Voltar para a sacola</button></form><div class="pe"><div><span>Total com entrega</span><b>${brl(total() + fr)}</b></div><button class="bt cheio" form="form">Ir para o pagamento</button></div>`;
  if (ui.etapa === 'pagar') h = `<h2>${ui.forma === 'pix' ? 'Pague com Pix' : 'Pague com cartão'}</h2><div class="corpo"><p>${ui.forma === 'pix' ? 'As peças ficam reservadas enquanto o pagamento é confirmado.' : 'No site final, abre aqui a página segura do meio de pagamento. A loja não vê os dados do cartão.'}</p><div class="pix">${ui.forma === 'pix' ? 'O QR Code do Pix aparece aqui na versão final' : 'O formulário seguro do cartão aparece aqui na versão final'}</div><button class="txt" data-etapa="dados">Voltar</button></div><div class="pe"><div><span>Total</span><b>${brl(total() + fr)}</b></div><button class="bt cheio" id="aprovar">Simular pagamento aprovado</button></div>`;
  if (ui.etapa === 'pronto') h = `<h2>Pedido ${ultimo.n} <i>confirmado</i></h2><div class="corpo"><p>${esc(ultimo.nome.split(' ')[0])}, seu pedido foi pago. No site final, a confirmação segue por e-mail e a loja recebe um aviso.</p><p class="sub">O estoque já baixou</p><ul class="baixa">${ultimo.baixas.map(b => `<li><span>${b.nome}</span><b><s>${b.de}</s> → ${b.para}</b></li>`).join('')}</ul></div><div class="pe"><a class="bt cheio" href="#painel" data-fechar>Ver no painel da loja</a><button class="txt cheio" data-fechar>Continuar comprando</button></div>`;
  $('#carrinho').innerHTML = `${x}<div class="gaveta">${h}</div>`;
}

function mover(id, t, d, motivo) {
  const de = E.estoque[id][t], para = Math.max(0, de + d);
  E.estoque[id][t] = para;
  const m = { nome: `${P(id).nome} ${t}`, de, para, motivo };
  E.movs = [m, ...E.movs].slice(0, 12);
  return m;
}
function aprovar() {
  // Confere de novo antes de baixar: a peça pode ter saído no balcão.
  const falta = E.sacola.flatMap(partes).find(([a, t]) => livre(a, t) < 0);
  if (falta) { ui.etapa = 'sacola'; gaveta(); falar(`${P(falta[0]).nome} ${falta[1]} acabou de sair. Ajuste a sacola.`); return; }
  const e = ENTREGAS.find(x => x.id === ui.entrega), n = E.prox++, soma = {};
  E.sacola.forEach(i => partes(i).forEach(([a, t]) => { const k = a + '|' + t; soma[k] = (soma[k] || 0) + i.qtd; }));
  const ped = { n, nome: ui.nome, resumo: E.sacola.map(i => (i.qtd > 1 ? i.qtd + '× ' : '') + nomeItem(i)).join(', '), total: total() + e.valor, forma: ui.forma === 'pix' ? 'Pix' : 'Cartão', entrega: e.nome, status: 'Pago' };
  E.sacola = [];
  const baixas = Object.entries(soma).map(([k, q]) => { const [a, t] = k.split('|'); return mover(a, t, -q, 'Pedido ' + n); });
  E.pedidos.unshift(ped); ultimo = { ...ped, baixas };
  ui.etapa = 'pronto'; salvar(); desenhar(); gaveta();
}

function painel() {
  const todos = PRODUTOS.flatMap(p => Object.values(E.estoque[p.id]));
  $('#nums').innerHTML = [[brl(E.pedidos.reduce((s, p) => s + p.total, 0)), 'vendido pelo site'], [E.pedidos.length, 'pedidos'], [todos.reduce((a, b) => a + b, 0), 'peças em estoque'], [todos.filter(n => n < 2).length, 'tamanhos para repor']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('#estoque').innerHTML = PRODUTOS.map(p => `<div class="linhaP">${foto(p.fotos[0])}<div><b>${p.nome}</b><div class="est">${Object.entries(E.estoque[p.id]).map(([t, n]) => `<div class="${n < 2 ? 'baixo' : ''}"><span>${t}</span><button data-est="${p.id}|${t}|-1" aria-label="Venda no balcão, ${p.nome} ${t}" ${n < 1 ? 'disabled' : ''}>−</button><b>${n}</b><button data-est="${p.id}|${t}|1" aria-label="Repor ${p.nome} ${t}">+</button></div>`).join('')}</div></div></div>`).join('');
  $('#pedidos').innerHTML = E.pedidos.map(p => `<div class="ped"><div><span>${p.n}, ${esc(p.nome)}</span><span>${brl(p.total)}</span></div>${esc(p.resumo)}<br><span class="nota">${p.forma}, ${p.entrega}</span><br><select id="st${p.n}" data-status="${p.n}" aria-label="Situação do pedido ${p.n}">${['Pago', 'Separado', 'Enviado', 'Entregue'].map(s => `<option ${s === p.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`).join('');
  $('#movs').innerHTML = E.movs.map(m => `<li><span>${m.nome}<br><span class="nota">${m.motivo}</span></span><b><s>${m.de}</s> → ${m.para}</b></li>`).join('') || '<li>Faça uma compra na loja para ver a baixa aparecer aqui.</li>';
}
function desenhar() { vitrine(); kit(); painel(); $('#conta').textContent = E.sacola.reduce((s, i) => s + i.qtd, 0); }
function rota() { const p = location.hash === '#painel', antes = !$('#gestao').hidden; $('#gestao').hidden = !p; $('#loja').hidden = p; if (p) scrollTo({ top: 0, behavior: 'instant' }); else if (antes) document.getElementById(location.hash.slice(1) || 'inicio')?.scrollIntoView(); }
const mudarSacola = (n, d) => { const i = E.sacola[n]; i.qtd += d; if (i.qtd < 1) E.sacola.splice(n, 1); salvar(); desenhar(); gaveta(); };

document.addEventListener('click', ev => {
  if (ev.target.tagName === 'DIALOG') { ev.target.close(); return; }
  const b = ev.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if ('fechar' in d) b.closest('dialog').close();
  if (d.cat) { ui.cat = d.cat; vitrine(); }
  if (d.peca) { atual = d.peca; tamSel = ''; ficha(); abrir($('#peca')); }
  if (d.tam) { tamSel = d.tam; ficha(); $(`#peca [data-tam="${d.tam}"]`).focus(); }
  if (d.saia) { ui.kit.saiaT = d.saia; kit(); }
  if (d.blusa) { ui.kit.blusaT = d.blusa; kit(); }
  if (d.menos) mudarSacola(+d.menos, -1);
  if (d.mais) mudarSacola(+d.mais, 1);
  if (d.etapa) { ui.etapa = d.etapa; gaveta(); }
  if (d.est) { const [a, t, q] = d.est.split('|'); mover(a, t, +q, +q < 0 ? 'Venda no balcão' : 'Reposição'); salvar(); desenhar(); $(`[data-est="${d.est}"]`)?.focus(); }
  if (b.id === 'por') { const p = P(atual); $('#peca').close(); por({ id: p.id, tam: tamSel, preco: p.preco }); }
  if (b.id === 'porKit') { por({ kit: true, preco: KIT.preco, ...ui.kit }); ui.kit.saiaT = ui.kit.blusaT = ''; kit(); }
  if (b.id === 'abrirSacola') { if (ui.etapa === 'pronto') ui.etapa = 'sacola'; gaveta(); abrir($('#carrinho')); }
  if (b.id === 'aprovar') aprovar();
  if (b.id === 'verEles') { ui.cat = 'Para eles'; ui.busca = $('#busca').value = ''; vitrine(); $('#pecas').scrollIntoView(); }
  if (b.id === 'zerar') { E = inicial(); ui.etapa = 'sacola'; salvar(); desenhar(); falar('Demonstração reiniciada.'); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'busca') { ui.busca = t.value; vitrine(); }
  if (['nome', 'email', 'endereco'].includes(t.id)) ui[t.id] = t.value;
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.name === 'saia' || t.name === 'blusa') { ui.kit[t.name] = t.value; ui.kit[t.name + 'T'] = ''; kit(); $(`[name=${t.name}]:checked`).focus(); }
  if (t.name === 'entrega' || t.name === 'forma') { ui[t.name] = t.value; gaveta(); $(`[name=${t.name}]:checked`).focus(); }
  if (t.dataset.status) { E.pedidos.find(p => p.n === +t.dataset.status).status = t.value; salvar(); falar('Situação atualizada.'); }
});
document.addEventListener('submit', ev => { ev.preventDefault(); ui.etapa = 'pagar'; gaveta(); });
addEventListener('hashchange', rota);

// Mantém o que a pessoa digitou quando uma versão nova do protótipo é publicada.
const hot = window.claude?.hot;
hot?.snapshot(() => ({ ui: { ...ui, etapa: ui.etapa === 'pronto' ? 'sacola' : ui.etapa }, aberta: $('#carrinho').open }));
const iniciar = d => { if (d?.ui) { ui = { ...ui, ...d.ui }; $('#busca').value = ui.busca; } desenhar(); rota(); if (d?.aberta) { gaveta(); abrir($('#carrinho')); } };
hot?.ready ? hot.ready(iniciar) : iniciar({});
}
