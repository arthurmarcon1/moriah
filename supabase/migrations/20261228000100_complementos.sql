-- Complementos da loja. Não altera nenhuma função nem tabela de estoque do schema.sql.

-- Regra do CLAUDE.md: peça com preço de exemplo não pode ficar ativa.
alter table produtos add column preco_exemplo boolean not null default false;
alter table produtos add constraint preco_exemplo_nao_publica check (not (ativo and preco_exemplo));

-- Link de pagamento do provedor, para a pessoa retomar o pagamento dentro do prazo.
alter table pedidos add column pagamento_link text;

-- Fila de e-mails: no máximo um aviso de cada tipo por pedido, mesmo com webhook repetido.
create table avisos (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos on delete cascade,
  tipo text not null check (tipo in ('confirmacao','venda_nova','enviado','sem_estoque','pagamento_duplicado','valor_divergente')),
  detalhe text not null default '',
  tentativas int not null default 0,
  proxima_em timestamptz not null default now(),
  enviado_em timestamptz, erro text,
  criado_em timestamptz not null default now(),
  unique (pedido_id, tipo)
);
create index on avisos (proxima_em) where enviado_em is null;

-- Limite de tentativas por visitante. A chave é um resumo criptográfico, não o IP.
create table tentativas (
  id bigint generated always as identity primary key,
  chave text not null, criado_em timestamptz not null default now()
);
create index on tentativas (chave, criado_em);
create function registrar_tentativa(p_chave text, p_max int, p_minutos int) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_chave, 0));
  delete from tentativas where criado_em < now() - interval '1 day';
  select count(*) into v_n from tentativas where chave = p_chave and criado_em > now() - make_interval(mins => p_minutos);
  if v_n >= p_max then return false; end if;
  insert into tentativas (chave) values (p_chave);
  return true;
end $$;

alter table avisos enable row level security;
alter table tentativas enable row level security;

-- Permissões explícitas: não dependem do padrão do projeto Supabase.
grant usage on schema public to anon, authenticated, service_role;
revoke all on all tables in schema public from anon, authenticated;
grant select on produtos, fotos, variacoes, kits, kit_opcoes, entregas to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
-- Nem o servidor escreve estoque direto: só pelas funções.
revoke insert, update on variacoes from service_role;
grant insert (produto_id, tamanho, cor, sku), update (tamanho, cor, sku) on variacoes to service_role;
revoke insert, update, delete on movimentos_estoque from service_role;
revoke execute on function registrar_tentativa(text,int,int) from public, anon, authenticated;
grant execute on function registrar_tentativa(text,int,int) to service_role;

-- Fotos das peças. A leitura é pública; a gravação passa pelo servidor.
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('pecas', 'pecas', true, 5242880, array['image/webp']) on conflict (id) do nothing;
  end if;
end $$;

-- Devolve à vitrine o que não foi pago, a cada 2 minutos, dentro do próprio banco.
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('liberar-expirados', '*/2 * * * *', 'select public.liberar_expirados()');
  end if;
end $$;
