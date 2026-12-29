import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import pg from 'pg';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { subirPostgres, prepararBanco, portaLivre } from '../scripts/pg.mjs';

let banco: { url: string; parar: () => Promise<void> }, db: pg.Pool, pasta: string;
const CLIENTE = JSON.stringify({ nome: 'Ana Teste', email: 'ana@exemplo.com', telefone: '55999990000' });
const um = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows[0];
const v = (slug: string, tam = 'M') => um('select v.* from variacoes v join produtos p on p.id=v.produto_id where p.slug=$1 and v.tamanho=$2', [slug, tam]);
const fixar = async (slug: string, tam: string, estoque: number) => { const x = await v(slug, tam); await db.query('update variacoes set estoque=$2, reservado=0 where id=$1', [x.id, estoque]); return x.id as string; };
const criarSql = 'select * from criar_pedido_em_ordem($1,$2,$3,$4,null,$5)';
const criar = async (itens: object[], kits: object[] = [], min = 30, c: pg.Pool | pg.PoolClient = db) =>
  (await c.query(criarSql, [JSON.stringify(itens), JSON.stringify(kits), CLIENTE, 'retirada', min])).rows[0] as { pedido_id: string; total: number };
const pagar = async (id: string, valor: number, pag = 'pag-' + id) => (await um('select confirmar_pagamento($1,$2,$3) r', [id, pag, valor])).r;

beforeAll(async () => {
  pasta = mkdtempSync(path.join(tmpdir(), 'moriah-pg-'));
  banco = await subirPostgres({ pasta, porta: await portaLivre() });
  await prepararBanco(banco.url, { seed: true });
  db = new pg.Pool({ connectionString: banco.url, max: 12 });
}, 60000);
afterAll(async () => { await db?.end(); await banco?.parar(); rmSync(pasta, { recursive: true, force: true }); });
beforeEach(async () => { await db.query('truncate pedidos, pedido_itens, movimentos_estoque, avisos, tentativas cascade'); });

describe('reserva e baixa', () => {
  it('última peça disputada por dois pedidos ao mesmo tempo: só um leva', async () => {
    for (let i = 0; i < 5; i++) {
      const id = await fixar('vestido-preto', 'M', 1);
      const [a, b] = await Promise.all([db.connect(), db.connect()]);
      const r = await Promise.allSettled([criar([{ variacao_id: id, qtd: 1 }], [], 30, a), criar([{ variacao_id: id, qtd: 1 }], [], 30, b)]);
      a.release(); b.release();
      expect(r.filter(x => x.status === 'fulfilled')).toHaveLength(1);
      expect(await v('vestido-preto')).toMatchObject({ estoque: 1, reservado: 1 });
    }
  });

  it('muitos pedidos simultâneos da mesma peça, avulsa e em kit, passam sem deadlock', async () => {
    const kit = (await um('select id from kits')).id, saia = await fixar('saia-canelada', 'M', 20), blusa = await fixar('regata-ribana', 'M', 20);
    const r = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => i % 2 ? criar([{ variacao_id: blusa, qtd: 1 }, { variacao_id: saia, qtd: 1 }]) : criar([], [{ kit_id: kit, variacoes: [saia, blusa], qtd: 1 }])));
    expect(r.filter(x => x.status === 'rejected')).toEqual([]);
    expect((await v('regata-ribana')).reservado).toBe(12);
  });

  it('pagamento confirmado duas vezes baixa uma vez só', async () => {
    const id = await fixar('vestido-preto', 'M', 3);
    const p = await criar([{ variacao_id: id, qtd: 2 }]);
    const r = await Promise.all([pagar(p.pedido_id, p.total), pagar(p.pedido_id, p.total)]);
    expect(r).toEqual(['pago', 'pago']);
    expect(await v('vestido-preto')).toMatchObject({ estoque: 1, reservado: 0 });
    expect((await um('select count(*)::int n, sum(delta)::int d from movimentos_estoque'))).toEqual({ n: 1, d: -2 });
  });

  it('valor pago menor que o total não confirma', async () => {
    const id = await fixar('vestido-preto', 'M', 1);
    const p = await criar([{ variacao_id: id, qtd: 1 }]);
    await expect(pagar(p.pedido_id, p.total - 1)).rejects.toThrow('VALOR_DIVERGENTE');
    expect(await v('vestido-preto')).toMatchObject({ estoque: 1, reservado: 1 });
  });

  it('reserva expirada volta para a vitrine', async () => {
    const id = await fixar('vestido-preto', 'M', 1);
    await criar([{ variacao_id: id, qtd: 1 }], [], -1);
    expect((await um('select liberar_expirados() n')).n).toBe(1);
    expect((await um('select liberar_expirados() n')).n).toBe(0);
    expect(await v('vestido-preto')).toMatchObject({ estoque: 1, reservado: 0 });
  });

  it('pagamento após expirar: com peça vira pago, sem peça vira pago_sem_estoque', async () => {
    const id = await fixar('vestido-preto', 'M', 1);
    const a = await criar([{ variacao_id: id, qtd: 1 }], [], -1); await db.query('select liberar_expirados()');
    const b = await criar([{ variacao_id: id, qtd: 1 }], [], -1); await db.query('select liberar_expirados()');
    expect(await pagar(a.pedido_id, a.total)).toBe('pago');
    expect(await pagar(b.pedido_id, b.total)).toBe('pago_sem_estoque');
    expect(await pagar(b.pedido_id, b.total)).toBe('pago_sem_estoque');
    expect(await v('vestido-preto')).toMatchObject({ estoque: 0, reservado: 0 });
  });

  it('balcão não vende peça reservada nem deixa estoque negativo', async () => {
    const id = await fixar('vestido-preto', 'M', 1);
    await criar([{ variacao_id: id, qtd: 1 }]);
    await expect(db.query("select mover_estoque($1,-1,'venda_balcao')", [id])).rejects.toThrow('SEM_ESTOQUE');
    expect(await v('vestido-preto')).toMatchObject({ estoque: 1, reservado: 1 });
  });

  it('preço vem do banco e quantidade inválida é recusada', async () => {
    const id = await fixar('vestido-preto', 'M', 5);
    expect((await criar([{ variacao_id: id, qtd: 2, preco: 1 }])).total).toBe(15980);
    await expect(criar([{ variacao_id: id, qtd: -1 }])).rejects.toThrow();
    await expect(criar([])).rejects.toThrow('PEDIDO_VAZIO');
  });
});

describe('kit', () => {
  it('cobra preço fechado e reserva as duas peças; peça errada é recusada', async () => {
    const kit = (await um('select id from kits')).id;
    const saia = await fixar('saia-canelada', 'M', 1), blusa = await fixar('regata-ribana', 'M', 2), errada = await fixar('vestido-preto', 'M', 2);
    await expect(criar([], [{ kit_id: kit, variacoes: [saia, errada], qtd: 1 }])).rejects.toThrow('KIT_INVALIDO');
    await expect(criar([], [{ kit_id: kit, variacoes: [saia], qtd: 1 }])).rejects.toThrow('KIT_INVALIDO');
    const p = await criar([{ variacao_id: blusa, qtd: 1 }], [{ kit_id: kit, variacoes: [saia, blusa], qtd: 1 }]);
    expect(p.total).toBe(9990 + 4990);
    expect((await v('regata-ribana')).reservado).toBe(2);
    await expect(criar([{ variacao_id: blusa, qtd: 1 }])).rejects.toThrow('SEM_ESTOQUE');
  });
});

describe('permissões', () => {
  const como = async (papel: string, sql: string) => { const c = await db.connect(); try { await c.query('begin'); await c.query(`set local role ${papel}`); return (await c.query(sql)).rows; } finally { await c.query('rollback'); c.release(); } };
  it('visitante não lê pedidos nem executa funções', async () => {
    for (const p of ['anon', 'authenticated']) {
      for (const t of ['pedidos', 'pedido_itens', 'movimentos_estoque', 'avisos', 'tentativas']) await expect(como(p, `select * from ${t}`)).rejects.toThrow('permission denied');
      for (const f of ['liberar_expirados()', "registrar_tentativa('x',1,1)", "confirmar_pagamento(gen_random_uuid(),'x',1)"]) await expect(como(p, `select ${f}`)).rejects.toThrow('permission denied');
      await expect(como(p, 'update produtos set preco_centavos=1')).rejects.toThrow('permission denied');
    }
  });
  it('visitante só vê peça ativa, e preço de exemplo não pode ser ativado', async () => {
    const vis = await como('anon', 'select ativo from produtos');
    expect(vis.length).toBeGreaterThan(0); expect(vis.every(x => x.ativo)).toBe(true);
    await expect(db.query('update produtos set ativo=true where preco_exemplo')).rejects.toThrow('preco_exemplo_nao_publica');
  });
  it('nem o servidor altera estoque fora das funções', async () => {
    await expect(como('service_role', 'update variacoes set estoque=99')).rejects.toThrow('permission denied');
    await expect(como('service_role', 'insert into variacoes (produto_id,tamanho,estoque) select id,$$XG$$,9 from produtos')).rejects.toThrow('permission denied');
  });
  it('limite de tentativas segura o excesso, mesmo em paralelo', async () => {
    const r = await Promise.all(Array.from({ length: 8 }, () => um("select registrar_tentativa('a',3,30) ok")));
    expect(r.filter(x => x.ok)).toHaveLength(3);
  });
});
