// Gera supabase/seed.sql a partir de prototipo/dados.js. Uso: node scripts/gerar-seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const cod = readFileSync(new URL('../prototipo/dados.js', import.meta.url), 'utf8');
const { PRODUTOS, KIT, ENTREGAS } = vm.runInNewContext(`${cod};({PRODUTOS,KIT,ENTREGAS})`);
const q = t => `'${String(t).replaceAll("'", "''")}'`;
const cent = n => Math.round(n * 100);
const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const s = {}; PRODUTOS.forEach(p => s[p.id] = slug(p.nome));
let o = `-- SÓ PARA DESENVOLVIMENTO. Gerado por scripts/gerar-seed.mjs. Não rode em produção.
-- Tamanhos, quantidades e valores de entrega são de exemplo. Peças com preço de exemplo entram pausadas.
`;
for (const [i, p] of PRODUTOS.entries()) {
  o += `insert into produtos (slug,nome,categoria,descricao,preco_centavos,preco_exemplo,ativo,criado_em) values (${q(s[p.id])},${q(p.nome)},${q(p.cat)},${q(p.desc)},${cent(p.preco)},${!!p.ex},${!p.ex},now() - interval '${i} minutes');\n`;
  for (const [n, f] of p.fotos.entries()) {
    const m = await sharp(fileURLToPath(new URL(`../public/fotos/${f}.webp`, import.meta.url))).metadata();
    o += `insert into fotos (produto_id,caminho,largura,altura,alt,ordem) select id,${q(`/fotos/${f}.webp`)},${m.width},${m.height},${q(p.nome + (n ? `, foto ${n + 1}` : ''))},${n} from produtos where slug=${q(s[p.id])};\n`;
  }
  for (const [t, n] of Object.entries(p.grade)) o += `insert into variacoes (produto_id,tamanho,estoque) select id,${q(t)},${n} from produtos where slug=${q(s[p.id])};\n`;
}
o += `insert into kits (nome,preco_centavos) values ('Kit saia e blusa',${cent(KIT.preco)});\n`;
[[1, KIT.saias], [2, KIT.blusas]].forEach(([g, ids]) => ids.forEach(id => o += `insert into kit_opcoes (kit_id,grupo,produto_id) select k.id,${g},p.id from kits k, produtos p where p.slug=${q(s[id])};\n`));
ENTREGAS.forEach(e => o += `insert into entregas (id,nome,preco_centavos) values (${q(e.id)},${q(e.nome + (e.valor ? ' (valor de exemplo)' : ''))},${cent(e.valor)});\n`);
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), o);
