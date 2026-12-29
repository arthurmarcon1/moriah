// Gera a demonstração estática em .demo/out, sem banco. Uso: npm run demo
// Copia as telas da loja, troca o que depende de servidor pelos arquivos de demo/ e exporta o site.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
// Endereço da demonstração, usado na foto da prévia do link.
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://moriah.apmarcon.workers.dev';
const raiz = path.resolve(import.meta.dirname, '..'), destino = path.join(raiz, '.demo'), d = (...p) => path.join(destino, ...p);
rmSync(destino, { recursive: true, force: true });
cpSync(path.join(raiz, 'src'), d('src'), { recursive: true });
cpSync(path.join(raiz, 'public'), d('public'), { recursive: true });

// Tudo que fala com banco, login ou pagamento fica de fora.
for (const f of ['proxy.ts', 'app/api', 'app/painel', 'app/sitemap.ts', 'app/(loja)/pedido', 'app/(loja)/pagamento-simulado', 'lib/banco.ts', 'lib/avisos.ts', 'lib/painel.ts', 'lib/pedidos.ts', 'lib/tipos-banco.ts', 'lib/vitrine.ts', 'lib/chamar.ts', 'lib/pagamento', 'componentes/AvisoTeste.tsx', 'componentes/painel/Barra.tsx', 'componentes/painel/FormEntrar.tsx', 'componentes/painel/NovaPeca.tsx', 'componentes/painel/EditarPeca.tsx', 'componentes/painel/fotos.ts']) {
  if (!existsSync(d('src', f))) throw new Error(`src/${f} mudou de lugar. Atualize scripts/demo.mjs.`);
  rmSync(d('src', f), { recursive: true });
}
// Se a tela existe nos dois lados, a da loja vira "Nome.original.tsx" e a da demonstração a reaproveita.
const listar = p => readdirSync(p, { recursive: true, withFileTypes: true }).filter(x => x.isFile()).map(x => path.join(x.parentPath, x.name));
for (const f of listar(path.join(raiz, 'demo/src'))) {
  const alvo = d('src', path.relative(path.join(raiz, 'demo/src'), f));
  if (existsSync(alvo)) renameSync(alvo, alvo.replace(/\.tsx?$/, '.original$&'));
  mkdirSync(path.dirname(alvo), { recursive: true }); cpSync(f, alvo);
}
for (const f of listar(d('src/app')).filter(f => /\.tsx?$/.test(f))) writeFileSync(f, readFileSync(f, 'utf8').replace("dynamic = 'force-dynamic'", "dynamic = 'force-static'"));
for (const f of ['next.config.ts', 'tsconfig.json', 'imagens.ts']) cpSync(path.join(raiz, 'demo', f), d(f));
cpSync(path.join(raiz, 'demo/_headers'), d('public/_headers'));

// Catálogo do protótipo. Peça com preço de exemplo não entra na vitrine.
const { PRODUTOS, KIT, ENTREGAS } = vm.runInNewContext(`${readFileSync(path.join(raiz, 'prototipo/dados.js'), 'utf8')};({PRODUTOS,KIT,ENTREGAS})`);
const uuid = (g, n) => `00000000-0000-4000-8000-${String(g).padStart(4, '0')}${String(n).padStart(8, '0')}`, cent = n => Math.round(n * 100);
const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ids = new Map(), pecas = [];
for (const [i, p] of PRODUTOS.entries()) {
  if (p.ex) continue;
  ids.set(p.id, uuid(1, i + 1));
  const fotos = await Promise.all(p.fotos.map(async (f, n) => { const m = await sharp(d('public/fotos', `${f}.webp`)).metadata(); return { src: `/fotos/${f}.webp`, alt: p.nome + (n ? `, foto ${n + 1}` : ''), l: m.width, a: m.height }; }));
  pecas.push({ id: uuid(1, i + 1), slug: slug(p.nome), nome: p.nome, categoria: p.cat, descricao: p.desc, preco: cent(p.preco), fotos, tamanhos: Object.entries(p.grade).map(([tamanho, livre], n) => ({ id: uuid(2, (i + 1) * 100 + n), tamanho, cor: '', livre })) });
}
writeFileSync(d('src/lib/dados-demo.json'), JSON.stringify({ pecas, kit: { id: uuid(3, 1), nome: 'Kit saia e blusa', preco: cent(KIT.preco), grupos: [KIT.saias, KIT.blusas].map(l => l.flatMap(x => ids.get(x) ?? [])) }, entregas: ENTREGAS.map(e => ({ id: e.id, nome: e.nome + (e.valor ? ' (valor de exemplo)' : ''), preco: cent(e.valor) })) }));

// Sem servidor de imagens, os tamanhos menores já saem prontos. Precisa bater com demo/imagens.ts.
for (const f of readdirSync(d('public/fotos')).filter(f => f.endsWith('.webp'))) await Promise.all([160, 400, 800].map(l => sharp(path.join(raiz, 'public/fotos', f)).resize({ width: l, withoutEnlargement: true }).webp({ quality: 84 }).toFile(d('public/fotos', f.replace('.webp', `-${l}.webp`)))));

const r = spawnSync(process.execPath, [path.join(raiz, 'node_modules/next/dist/bin/next'), 'build'], { cwd: destino, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_SITE_URL: SITE } });
if (r.status) process.exit(r.status ?? 1);
console.log('\nDemonstração pronta em .demo/out');
