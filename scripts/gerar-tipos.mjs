// Gera src/lib/tipos-banco.ts a partir das migrações, no formato que o supabase-js entende. Uso: npm run tipos:banco
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { subirPostgres, prepararBanco, portaLivre } from './pg.mjs';
const pasta = mkdtempSync(path.join(tmpdir(), 'moriah-tipos-'));
const banco = await subirPostgres({ pasta, porta: await portaLivre() });
await prepararBanco(banco.url);
const c = new pg.Client(banco.url); await c.connect();
const ts = t => ({ int4: 'number', int8: 'number', bool: 'boolean', jsonb: 'Json' }[t] ?? 'string');
const cols = (await c.query(`select table_name t, column_name c, udt_name u, is_nullable='YES' n, (column_default is not null or is_identity='YES') d from information_schema.columns where table_schema='public' order by 1, ordinal_position`)).rows;
const fks = (await c.query(`select k.conname, k.conrelid::regclass::text t, k.confrelid::regclass::text r, (select array_agg(a.attname::text order by o) from unnest(k.conkey) with ordinality x(n,o) join pg_attribute a on a.attrelid=k.conrelid and a.attnum=x.n) c, (select array_agg(a.attname::text order by o) from unnest(k.confkey) with ordinality x(n,o) join pg_attribute a on a.attrelid=k.confrelid and a.attnum=x.n) rc from pg_constraint k where k.contype='f' and k.connamespace='public'::regnamespace order by 1`)).rows;
let o = `// Gerado por scripts/gerar-tipos.mjs. Não edite à mão.\nexport type Json = string | number | boolean | null | { [k: string]: Json | undefined } | Json[];\nexport type Database = {\n  public: {\n    Tables: {\n`;
for (const t of [...new Set(cols.map(x => x.t))]) {
  const l = cols.filter(x => x.t === t), linha = f => l.map(f).join('; ');
  o += `      ${t}: {\n        Row: { ${linha(x => `${x.c}: ${ts(x.u)}${x.n ? ' | null' : ''}`)} };\n        Insert: { ${linha(x => `${x.c}${x.n || x.d ? '?' : ''}: ${ts(x.u)}${x.n ? ' | null' : ''}`)} };\n        Update: { ${linha(x => `${x.c}?: ${ts(x.u)}${x.n ? ' | null' : ''}`)} };\n        Relationships: [${fks.filter(f => f.t === t).map(f => `{ foreignKeyName: '${f.conname}'; columns: [${f.c.map(x => `'${x}'`)}]; isOneToOne: false; referencedRelation: '${f.r}'; referencedColumns: [${f.rc.map(x => `'${x}'`)}] }`).join(', ')}];\n      };\n`;
}
o += `    };\n    Views: { [_ in never]: never };\n    Functions: {
      criar_pedido: { Args: { p_itens: Json; p_kits: Json; p_cliente: Json; p_entrega: string; p_endereco: Json; p_minutos?: number }; Returns: { pedido_id: string; pedido_numero: number; total: number }[] };
      criar_pedido_em_ordem: { Args: { p_itens: Json; p_kits: Json; p_cliente: Json; p_entrega: string; p_endereco: Json; p_minutos?: number }; Returns: { pedido_id: string; pedido_numero: number; total: number }[] };
      confirmar_pagamento: { Args: { p_pedido: string; p_pagamento: string; p_valor: number }; Returns: string };
      liberar_expirados: { Args: Record<PropertyKey, never>; Returns: number };
      mover_estoque: { Args: { p_variacao: string; p_delta: number; p_motivo: string }; Returns: number };
      registrar_tentativa: { Args: { p_chave: string; p_max: number; p_minutos: number }; Returns: boolean };
    };\n    Enums: { [_ in never]: never };\n    CompositeTypes: { [_ in never]: never };\n  };\n};\n`;
writeFileSync(new URL('../src/lib/tipos-banco.ts', import.meta.url), o);
await c.end(); await banco.parar(); rmSync(pasta, { recursive: true, force: true });
