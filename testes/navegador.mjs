// Fluxo completo no navegador. Precisa de "npm run banco:local" e do site no ar. Uso: node testes/navegador.mjs [loja|painel] [pasta das telas]
import { chromium } from 'playwright';
import pg from 'pg';
import path from 'node:path';
const [parte = 'loja', pasta] = process.argv.slice(2), SITE = process.env.SITE ?? 'http://localhost:3000';
const db = new pg.Client('postgres://postgres:postgres@127.0.0.1:54322/postgres'); await db.connect();
const nav = await chromium.launch(); let falhas = 0;
const ok = (c, t) => { console.log(`${c ? 'ok   ' : 'FALHA'} ${t}`); if (!c) falhas++; };
const est = async (slug, tam) => (await db.query('select v.id, v.estoque e, v.reservado r from variacoes v join produtos p on p.id=v.produto_id where slug=$1 and tamanho=$2', [slug, tam])).rows[0];
const tela = async (pg, nome, full = true) => { if (!pasta) return; if (full) { await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: 'instant' }); }); await pg.waitForLoadState('networkidle'); } await pg.screenshot({ path: path.join(pasta, `${nome}.png`), fullPage: full }); };
const abrir = async (w, extra = {}) => { const c = await nav.newContext({ viewport: { width: w, height: w < 500 ? 844 : 860 }, hasTouch: w < 500, isMobile: w < 500, extraHTTPHeaders: { 'x-forwarded-for': `t-${Date.now()}-${w}` }, ...extra }); const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok(false, `erro na página: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/status of (409|422|429)/.test(m.text())) ok(false, `console: ${m.text().slice(0, 200)}`); }); return p; };
const semRolagem = async (p, n) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(d <= 0, `${n}: sem rolagem lateral (${d})`); };
const toques = async (p, n) => { const r = await p.evaluate(() => [...document.querySelectorAll('button,nav a,.bt,input:not([type=radio]):not([type=checkbox]):not([type=file])')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => (e.textContent || e.name || e.tagName).slice(0, 25) + ' ' + Math.round(e.getBoundingClientRect().height))); ok(!r.length, `${n}: toques de 44px ${r.slice(0, 5).join(' | ')}`); };
try {
  if (parte === 'loja') {
    await db.query("update variacoes set estoque=3, reservado=0 where id=$1", [(await est('vestido-verde-de-alcinha', 'M')).id]);
    const p = await abrir(390), d = await abrir(1280);
    await Promise.all([p.goto(SITE), d.goto(SITE)]);
    for (const [x, n] of [[p, 'inicio-390'], [d, 'inicio-1280']]) { await semRolagem(x, n); await tela(x, n);
      const ruins = await x.evaluate(async () => { const r = []; for (const i of document.images) { i.scrollIntoView({ behavior: 'instant' }); for (let n = 0; n < 50 && !(i.complete && i.naturalWidth); n++) await new Promise(ok => setTimeout(ok, 100)); if (!i.naturalWidth) r.push(i.alt || i.src); } return r; }); ok(!ruins.length, `${n}: todas as fotos carregam ${ruins}`); }
    await toques(p, 'inicio-390');
    ok(await p.locator('.grade .peca').count() >= 12 && !(await p.locator('.grade').innerText()).includes('Vestido floral'), 'só peças com preço publicado aparecem');
    await p.getByRole('searchbox').fill('xyz'); ok(await p.getByText('Nenhuma peça encontrada').isVisible(), 'busca sem resultado');
    await p.getByRole('searchbox').fill('sandalia'); await p.getByText('1 peça', { exact: true }).waitFor(); ok(await p.locator('.grade .peca').count() === 1, 'busca sem acento');
    await p.goto(`${SITE}/peca/vestido-verde-de-alcinha`);
    ok(await p.getByRole('button', { name: 'GG esgotado' }).isDisabled(), 'tamanho sem estoque desativado');
    const a = await est('vestido-verde-de-alcinha', 'M');
    await p.getByRole('button', { name: 'M', exact: true }).click(); { const f = await p.locator('.fotos img').first().evaluate(i => Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight)); ok(f < 0.02, 'foto da peça sem distorção'); } await tela(p, 'peca-390'); await semRolagem(p, 'peca-390');
    await d.goto(`${SITE}/peca/polo-mormaii`); await tela(d, 'peca-1280');
    await p.getByRole('button', { name: 'Colocar na sacola' }).click();
    const s = p.getByRole('dialog'); await s.getByText('Vestido verde de alcinha').waitFor();
    while (await s.getByRole('button', { name: /Aumentar/ }).isEnabled()) { const q = await s.locator('.passo b').innerText(); await s.getByRole('button', { name: /Aumentar/ }).click(); await p.waitForFunction(q => document.querySelector('.passo b')?.textContent !== q && document.querySelector('.gaveta')?.getAttribute('aria-busy') === 'false', q); }
    ok(Number(await s.locator('.passo b').innerText()) === a.e - a.r, 'sacola para no limite do estoque');
    await toques(p, 'sacola-390'); await tela(p, 'sacola-390', false);
    await s.getByRole('button', { name: /Diminuir/ }).click(); await p.waitForFunction(() => document.querySelector('.gaveta')?.getAttribute('aria-busy') === 'false');
    const q = Number(await s.locator('.passo b').innerText());
    await s.getByRole('button', { name: 'Fechar pedido' }).click();
    await s.getByLabel('Nome').fill('Ana Teste'); await s.getByLabel('E-mail').fill('ana@exemplo.com'); await s.getByLabel('Telefone').fill('123');
    await s.getByText('Entrega em Santa Maria').click(); for (const [r, v] of [['CEP', '97010-000'], ['Rua', 'Rua do Teste'], ['Número', '10'], ['Bairro', 'Centro'], ['Cidade', 'Santa Maria'], ['Estado', 'RS']]) await s.getByLabel(r, { exact: true }).fill(v);
    await s.getByRole('button', { name: 'Ir para o pagamento' }).click(); await s.getByText('telefone com DDD').waitFor(); ok(true, 'telefone inválido é apontado no campo'); await tela(p, 'dados-390', false);
    await s.getByLabel('Telefone').fill('(55) 99999-0000'); await s.getByRole('button', { name: 'Ir para o pagamento' }).click();
    await p.waitForURL('**/pagamento-simulado/**'); const id = p.url().split('/').pop();
    ok((await est('vestido-verde-de-alcinha', 'M')).r === a.r + q, 'peça reservada durante o pagamento');
    await p.goto(`${SITE}/pedido/${id}`); ok(await p.getByRole('heading', { name: /reservado/ }).isVisible(), 'abrir a página de retorno não confirma nada');
    await p.getByRole('button', { name: 'Pagar agora' }).click(); await p.waitForURL('**/pagamento-simulado/**');
    await p.getByRole('button', { name: /Simular/ }).click(); await p.getByRole('heading', { name: /confirmado/ }).waitFor(); await tela(p, 'pedido-390');
    const b = await est('vestido-verde-de-alcinha', 'M'); ok(b.e === a.e - q && b.r === a.r, `pagamento baixou o estoque de ${a.e} para ${b.e}`);
    const txt = await p.locator('main').innerText(); ok(!/ana@|99999|Rua do Teste/.test(txt), 'página do pedido não mostra e-mail, telefone nem endereço');
    ok((await db.query('select 1 from avisos where pedido_id=$1', [id])).rowCount === 2, 'dois avisos na fila, um para a cliente e um para a loja');
    const forjado = await fetch(`${SITE}/api/pagamento/aviso?type=payment&data.id=simulado-${id}`, { method: 'POST', headers: { 'x-signature': 'falso' } }); ok(forjado.status === 401, 'webhook sem assinatura válida é recusado');
    // animações: pausar e movimento reduzido não podem esconder nada
    { const x = await abrir(390); await x.goto(SITE); await x.getByRole('button', { name: 'Pausar animações' }).click(); await x.getByRole('button', { name: /^Sacola/ }).click(); const g = await x.locator('.gaveta h2').boundingBox(); ok(g && g.x >= 0 && g.x < 390, 'com animações pausadas a sacola abre'); await x.context().close();
      const y = await abrir(1280, { reducedMotion: 'reduce' }); await y.goto(SITE); ok(!(await y.locator('.cortina').isVisible()) && await y.getByRole('heading', { level: 1 }).isVisible(), 'com movimento reduzido a cortina não aparece'); ok(await y.locator('.look').last().evaluate(e => { e.scrollIntoView({ inline: 'end' }); return e.getBoundingClientRect().left < innerWidth; }), 'com movimento reduzido a passarela rola à mão'); await y.context().close();
      const z = await abrir(1280, { javaScriptEnabled: false }); await z.goto(SITE); ok(await z.locator('.peca').first().evaluate(e => getComputedStyle(e).opacity).catch(() => '1') === '1', 'sem JavaScript as peças aparecem'); await z.context().close();
      const w = await abrir(1280); await w.goto(`${SITE}/#visita`); await w.waitForTimeout(1200); ok(Math.abs(await w.locator('#visita').evaluate(e => e.getBoundingClientRect().top)) < 130, 'link direto para uma seção para no lugar certo');
      await w.goto(`${SITE}/contato`); await w.goto(SITE); await w.waitForTimeout(6800); ok(await w.locator('.parede img').nth(1).evaluate(i => i.classList.contains('agora') && i.naturalWidth > 0), 'o provador troca de look sozinho'); await w.locator('.peca', { hasText: 'Vestido preto' }).click(); await w.waitForURL('**/peca/vestido-preto'); ok(await w.getByRole('heading', { level: 1, name: 'Vestido preto' }).isVisible(), 'clicar na peça da arara abre a página dela'); await w.getByRole('link', { name: /← / }).click(); await w.locator('.grade .peca').first().waitFor(); await w.locator('.cortina').count().then(n => ok(n === 0, 'a cortina não repete ao voltar')); await w.context().close(); }
    // kit
    await d.goto(`${SITE}/#kit`); const saia = await est('saia-canelada', 'M'), regata = await est('regata-ribana', 'P');
    await d.getByRole('group', { name: 'Tamanho de Saia canelada' }).getByRole('button', { name: 'M', exact: true }).click(); await d.getByRole('group', { name: 'Tamanho de Regata ribana' }).getByRole('button', { name: 'P', exact: true }).click();
    await d.getByRole('button', { name: 'Colocar kit na sacola' }).click(); await d.getByRole('dialog').getByText('Saia canelada M + Regata ribana P').waitFor(); await tela(d, 'kit-sacola-1280', false);
    // preço adulterado e disputa pela última peça
    const post = (corpo, ip) => fetch(`${SITE}/api/pedidos`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify(corpo) }).then(async r => ({ s: r.status, ...(await r.json()) }));
    const cliente = { nome: 'Bia Teste', email: 'bia@exemplo.com', telefone: '55999990000' }, u = Date.now();
    ok((await post({ itens: [{ v: regata.id, q: 1 }], cliente, entrega: 'retirada', totalVisto: 1 }, `a${u}`)).s === 409, 'total adulterado é recusado');
    const ult = await est('camiseta-mormaii', 'P'); await db.query('update variacoes set estoque=1,reservado=0 where id=$1', [ult.id]);
    const r = await Promise.all(Array.from({ length: 6 }, (_, i) => post({ itens: [{ v: ult.id, q: 1 }], cliente, entrega: 'retirada', totalVisto: 9990 }, `d${i}${u}`)));
    ok(r.filter(x => x.s === 200).length === 1 && r.filter(x => x.s === 409).length === 5, `última peça disputada por 6 pedidos: ${r.map(x => x.s)}`);
    const v3 = await est('regata-ribana', 'G'); await db.query('update variacoes set estoque=40,reservado=0 where id=$1', [v3.id]);
    const sim = await Promise.all(Array.from({ length: 8 }, (_, i) => post({ itens: [{ v: v3.id, q: 1 }], cliente, entrega: 'retirada', totalVisto: 4990 }, `e${i}${u}`))); ok(sim.every(x => x.s === 200), `8 pedidos simultâneos com estoque passam todos: ${sim.map(x => x.s)}`);
    const lim = []; for (let i = 0; i < 7; i++) lim.push((await post({ itens: [{ v: v3.id, q: 1 }], cliente, entrega: 'retirada', totalVisto: 4990 }, `f${u}`)).s); ok(lim[5] === 200 && lim[6] === 429, `limite por visitante: ${lim}`);
    await db.query("update pedidos set expira_em=now()-interval '1 minute' where status='aguardando_pagamento'");
    ok((await fetch(`${SITE}/api/tarefas`)).status === 401, 'tarefa agendada exige segredo');
    const seg = process.env.CRON_SECRET ?? 'segredo-somente-para-desenvolvimento-local-moriah', tar = await (await fetch(`${SITE}/api/tarefas`, { headers: { authorization: `Bearer ${seg}` } })).json(); ok(tar.liberados >= 15 && (await est('regata-ribana', 'G')).r === 0, `reservas vencidas liberadas: ${tar.liberados}`);
    ok(saia.e === (await est('saia-canelada', 'M')).e, 'colocar kit na sacola não mexe no estoque');
    for (const c of ['trocas', 'privacidade', 'contato']) { await p.goto(`${SITE}/${c}`); await semRolagem(p, c); }
    ok((await (await fetch(`${SITE}/robots.txt`)).text()).includes('Disallow: /'), 'Google bloqueado até o lançamento');
  } else {
    const p = await abrir(390);
    await p.goto(`${SITE}/painel/pedidos`); ok(p.url().endsWith('/painel/entrar'), 'painel sem login manda para a entrada');
    ok((await fetch(`${SITE}/painel/api/fotos?produto=00000000-0000-4000-8000-000000000000`, { method: 'POST', body: 'x' })).status === 401, 'envio de foto sem login é recusado');
    await p.getByLabel('E-mail').fill('loja@exemplo.com'); await p.getByLabel('Senha').fill('errada'); await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('não conferem').waitFor(); ok(true, 'senha errada não entra'); await tela(p, 'entrar-390');
    await p.getByLabel('E-mail').fill('loja@exemplo.com'); await p.getByLabel('Senha').fill('moriah-local'); await p.getByRole('button', { name: 'Entrar' }).click(); await p.waitForURL('**/painel');
    await p.getByText('peças em estoque').waitFor(); await semRolagem(p, 'painel-390'); await toques(p, 'painel-390'); await p.waitForFunction(() => [...document.querySelectorAll('.linhaP img')].slice(0, 2).every(i => i.naturalWidth > 0)); ok(true, 'fotos do estoque carregam'); await tela(p, 'painel-390', false);
    const a = await est('vestido-preto', 'M'); await p.getByRole('button', { name: 'Venda no balcão, Vestido preto M' }).click(); await p.getByText('Venda no balcão: Vestido preto M.').waitFor(); ok((await est('vestido-preto', 'M')).e === a.e - 1, 'venda no balcão com um toque');
    await p.getByRole('button', { name: 'Desfazer' }).click(); await p.getByText('Desfeito').waitFor(); ok((await est('vestido-preto', 'M')).e === a.e, 'desfazer devolve');
    await p.goto(`${SITE}/painel/pecas/nova`); const t0 = Date.now(), nome = `Blusa de teste ${t0 % 100000}`;
    await p.locator('input[type=file]').setInputFiles([path.resolve('prototipo/img/blusa-linho.jpg'), path.resolve('prototipo/img/t-shirt-bellagio.jpg')]);
    await p.getByLabel('Nome da peça').fill(nome); await p.getByLabel('Categoria').selectOption('Blusas'); await p.getByLabel('Preço (R$)').fill('59,90'); await p.getByLabel('P', { exact: true }).fill('2'); await p.getByLabel('M', { exact: true }).fill('1'); await tela(p, 'nova-390');
    await p.getByRole('button', { name: 'Salvar peça' }).click(); await p.waitForURL(/pecas\/[0-9a-f-]{36}$/, { timeout: 25000 }); await p.getByText('Na vitrine', { exact: true }).waitFor(); ok(await p.locator('.fotosEd figure').count() === 2, `peça nova com 2 fotos na vitrine em ${((Date.now() - t0) / 1000).toFixed(1)}s`); await tela(p, 'editar-390');
    await p.goto(SITE); await p.getByText(nome).waitFor(); ok(await p.locator('.peca', { hasText: nome }).locator('img').first().evaluate(async i => { i.scrollIntoView(); await i.decode().catch(() => {}); return i.naturalWidth > 0; }), 'peça nova aparece na loja com a foto');
    await p.goto(`${SITE}/painel/pecas`); await p.getByText('Saia midi verde').click(); await p.getByRole('button', { name: 'Colocar na vitrine' }).click(); await p.getByText('Confirme o preço antes').waitFor(); ok(true, 'preço de exemplo não vai para a vitrine');
    await db.query("insert into pedidos (cliente_nome,cliente_email,cliente_telefone,entrega_id,frete_centavos,total_centavos,expira_em,status,pago_em) values ('Carla Teste','c@exemplo.com','55999990000','retirada',0,7990,now(),'pago',now())");
    const { rows: [{ numero }] } = await db.query('select max(numero) numero from pedidos'); const ped = () => p.locator('.ped', { hasText: `${numero},` });
    await p.goto(`${SITE}/painel/pedidos`); await ped().getByRole('button', { name: 'Marcar como separado' }).click(); await ped().getByRole('button', { name: 'Pronto para retirada' }).waitFor(); await tela(p, 'pedidos-390', false); await ped().getByRole('button', { name: 'Pronto para retirada' }).click(); await ped().waitFor({ state: 'detached' }); await p.getByRole('link', { name: 'Enviados' }).click(); await ped().getByText('Pronto para retirada').waitFor(); ok(true, 'pedido avança até pronto para retirada');
    await p.goto(`${SITE}/painel/movimentos`); ok(await p.getByText('Correção').first().isVisible(), 'histórico mostra o motivo');
    await p.getByRole('button', { name: 'Sair' }).click(); await p.waitForURL('**/entrar'); await p.goto(`${SITE}/painel`); ok(p.url().endsWith('/entrar'), 'sair encerra o acesso');
  }
} catch (e) { ok(false, e.message.slice(0, 700)); if (pasta) for (const c of nav.contexts()) for (const [i, x] of c.pages().entries()) await x.screenshot({ path: path.join(pasta, `falha-${parte}-${i}.png`) }).catch(() => {}); }
await nav.close(); await db.end(); console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo'); process.exit(falhas ? 1 : 0);
