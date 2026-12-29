-- Moriah: catálogo, estoque por tamanho/cor, pedidos e baixa automática.
-- Regra central: disponível = estoque - reservado. Só as funções abaixo mexem nesses números.

create table produtos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nome text not null,
  categoria text not null,
  descricao text not null default '',
  preco_centavos int not null check (preco_centavos > 0),
  ativo boolean not null default false,
  criado_em timestamptz not null default now()
);
create table fotos (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references produtos on delete cascade,
  caminho text not null, alt text not null default '', ordem int not null default 0
);
create table variacoes (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references produtos on delete cascade,
  tamanho text not null, cor text not null default '', sku text unique,
  estoque int not null default 0 check (estoque >= 0),
  reservado int not null default 0 check (reservado >= 0),
  check (reservado <= estoque),
  unique (produto_id, tamanho, cor)
);
create table kits (
  id uuid primary key default gen_random_uuid(),
  nome text not null, preco_centavos int not null check (preco_centavos > 0),
  ativo boolean not null default true
);
-- Cada grupo do kit (ex.: 1 = saia, 2 = blusa) recebe exatamente uma peça.
create table kit_opcoes (
  kit_id uuid references kits on delete cascade,
  grupo int not null, produto_id uuid references produtos on delete cascade,
  primary key (kit_id, grupo, produto_id)
);
create table entregas (
  id text primary key, nome text not null, preco_centavos int not null check (preco_centavos >= 0),
  ativo boolean not null default true
);
create table pedidos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity (start with 1001) unique,
  status text not null default 'aguardando_pagamento' check (status in
    ('aguardando_pagamento','pago','separado','enviado','entregue','expirado','cancelado','pago_sem_estoque')),
  cliente_nome text not null, cliente_email text not null, cliente_telefone text,
  entrega_id text not null references entregas, endereco jsonb,
  frete_centavos int not null, total_centavos int not null,
  pagamento_id text unique, expira_em timestamptz not null,
  criado_em timestamptz not null default now(), pago_em timestamptz
);
-- Uma linha por peça física que sai do estoque. valor_centavos é o total da linha.
create table pedido_itens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos on delete cascade,
  variacao_id uuid not null references variacoes,
  kit_id uuid references kits, descricao text not null,
  qtd int not null check (qtd > 0), valor_centavos int not null
);
create table movimentos_estoque (
  id bigint generated always as identity primary key,
  variacao_id uuid not null references variacoes on delete cascade,
  delta int not null, motivo text not null check (motivo in ('venda_site','venda_balcao','reposicao','ajuste','devolucao')),
  pedido_id uuid references pedidos, criado_em timestamptz not null default now()
);
create index on variacoes (produto_id);
create index on pedido_itens (pedido_id);
create index on pedidos (status, expira_em);

-- Cria o pedido e reserva as peças numa única transação. O preço vem do banco, nunca do navegador.
-- p_itens: [{"variacao_id":"...","qtd":1}]   p_kits: [{"kit_id":"...","variacoes":["saia","blusa"],"qtd":1}]
create function criar_pedido(p_itens jsonb, p_kits jsonb, p_cliente jsonb, p_entrega text, p_endereco jsonb, p_minutos int default 30)
returns table (pedido_id uuid, pedido_numero bigint, total int)
language plpgsql security definer set search_path = public as $$
declare v_ped uuid; v_num bigint; v_frete int; v_total int := 0; r record; v_v uuid; v_kit kits; v_n int; v_primeira boolean; v_q int;
begin
  select e.preco_centavos into v_frete from entregas e where e.id = p_entrega and e.ativo;
  if v_frete is null then raise exception 'ENTREGA_INVALIDA'; end if;

  insert into pedidos (cliente_nome, cliente_email, cliente_telefone, entrega_id, endereco, frete_centavos, total_centavos, expira_em)
  values (p_cliente->>'nome', p_cliente->>'email', p_cliente->>'telefone', p_entrega, p_endereco, v_frete, 0, now() + make_interval(mins => p_minutos))
  returning id, numero into v_ped, v_num;

  for r in select (x->>'variacao_id')::uuid as vid, (x->>'qtd')::int as qtd from jsonb_array_elements(coalesce(p_itens, '[]')) x loop
    insert into pedido_itens (pedido_id, variacao_id, descricao, qtd, valor_centavos)
    select v_ped, v.id, concat_ws(' ', p.nome, v.tamanho, nullif(v.cor, '')), r.qtd, p.preco_centavos * r.qtd
    from variacoes v join produtos p on p.id = v.produto_id where v.id = r.vid and p.ativo;
    if not found then raise exception 'PRODUTO_INVALIDO'; end if;
  end loop;

  for r in select x from jsonb_array_elements(coalesce(p_kits, '[]')) x loop
    select * into v_kit from kits k where k.id = (r.x->>'kit_id')::uuid and k.ativo;
    if v_kit.id is null then raise exception 'KIT_INVALIDO'; end if;
    select count(distinct o.grupo) into v_n from kit_opcoes o where o.kit_id = v_kit.id;
    if jsonb_array_length(r.x->'variacoes') <> v_n or v_n <> (
      select count(distinct o.grupo) from jsonb_array_elements_text(r.x->'variacoes') t
      join variacoes v on v.id = t::uuid join kit_opcoes o on o.produto_id = v.produto_id and o.kit_id = v_kit.id)
    then raise exception 'KIT_INVALIDO'; end if;
    v_primeira := true; v_q := (r.x->>'qtd')::int;
    for v_v in select t::uuid from jsonb_array_elements_text(r.x->'variacoes') t loop
      insert into pedido_itens (pedido_id, variacao_id, kit_id, descricao, qtd, valor_centavos)
      select v_ped, v.id, v_kit.id, v_kit.nome || ': ' || concat_ws(' ', p.nome, v.tamanho, nullif(v.cor, '')), v_q,
             case when v_primeira then v_kit.preco_centavos * v_q else 0 end
      from variacoes v join produtos p on p.id = v.produto_id where v.id = v_v and p.ativo;
      if not found then raise exception 'PRODUTO_INVALIDO'; end if;
      v_primeira := false;
    end loop;
  end loop;

  -- Trava sempre na mesma ordem para dois pedidos simultâneos não se bloquearem.
  perform 1 from variacoes v where v.id in (select i.variacao_id from pedido_itens i where i.pedido_id = v_ped) order by v.id for update;
  for r in select i.variacao_id, sum(i.qtd)::int as q, min(i.descricao) as d from pedido_itens i where i.pedido_id = v_ped group by 1 loop
    update variacoes v set reservado = v.reservado + r.q where v.id = r.variacao_id and v.estoque - v.reservado >= r.q;
    if not found then raise exception 'SEM_ESTOQUE:%', r.d; end if;
  end loop;

  select sum(i.valor_centavos) into v_total from pedido_itens i where i.pedido_id = v_ped;
  if v_total is null then raise exception 'PEDIDO_VAZIO'; end if;
  update pedidos set total_centavos = v_total + v_frete where id = v_ped;
  return query select v_ped, v_num, v_total + v_frete;
end $$;

-- Chamada só pelo webhook, depois de consultar o pagamento no provedor. Pode ser repetida sem baixar duas vezes.
create function confirmar_pagamento(p_pedido uuid, p_pagamento text, p_valor int) returns text
language plpgsql security definer set search_path = public as $$
declare v pedidos; v_ok boolean;
begin
  select * into v from pedidos where id = p_pedido for update;
  if v.id is null then raise exception 'PEDIDO_NAO_ENCONTRADO'; end if;
  if v.pago_em is not null then return v.status; end if;
  if p_valor < v.total_centavos then raise exception 'VALOR_DIVERGENTE'; end if;
  perform 1 from variacoes where id in (select variacao_id from pedido_itens where pedido_id = p_pedido) order by id for update;

  if v.status in ('expirado','cancelado') then
    -- Pagou depois do prazo: só segue se ainda houver peça livre.
    select bool_and(x.estoque - x.reservado >= t.q) into v_ok
    from (select variacao_id, sum(qtd)::int q from pedido_itens where pedido_id = p_pedido group by 1) t join variacoes x on x.id = t.variacao_id;
    if not v_ok then
      update pedidos set status = 'pago_sem_estoque', pagamento_id = p_pagamento, pago_em = now() where id = p_pedido;
      return 'pago_sem_estoque';
    end if;
    update variacoes x set estoque = x.estoque - t.q
    from (select variacao_id, sum(qtd)::int q from pedido_itens where pedido_id = p_pedido group by 1) t where x.id = t.variacao_id;
  else
    update variacoes x set estoque = x.estoque - t.q, reservado = x.reservado - t.q
    from (select variacao_id, sum(qtd)::int q from pedido_itens where pedido_id = p_pedido group by 1) t where x.id = t.variacao_id;
  end if;
  insert into movimentos_estoque (variacao_id, delta, motivo, pedido_id)
  select variacao_id, -sum(qtd)::int, 'venda_site', p_pedido from pedido_itens where pedido_id = p_pedido group by 1;
  update pedidos set status = 'pago', pagamento_id = p_pagamento, pago_em = now() where id = p_pedido;
  return 'pago';
end $$;

-- Rodar a cada poucos minutos: devolve à vitrine o que não foi pago.
create function liberar_expirados() returns int
language plpgsql security definer set search_path = public as $$
declare p record; n int := 0;
begin
  for p in select id from pedidos where status = 'aguardando_pagamento' and expira_em < now() for update skip locked loop
    perform 1 from variacoes where id in (select variacao_id from pedido_itens where pedido_id = p.id) order by id for update;
    update variacoes x set reservado = x.reservado - t.q
    from (select variacao_id, sum(qtd)::int q from pedido_itens where pedido_id = p.id group by 1) t where x.id = t.variacao_id;
    update pedidos set status = 'expirado' where id = p.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- Balcão, reposição, ajuste e devolução. Não deixa vender no balcão uma peça reservada por pedido em andamento.
create function mover_estoque(p_variacao uuid, p_delta int, p_motivo text) returns int
language plpgsql security definer set search_path = public as $$
declare v_novo int;
begin
  update variacoes set estoque = estoque + p_delta where id = p_variacao and estoque + p_delta >= reservado returning estoque into v_novo;
  if v_novo is null then raise exception 'SEM_ESTOQUE'; end if;
  insert into movimentos_estoque (variacao_id, delta, motivo) values (p_variacao, p_delta, p_motivo);
  return v_novo;
end $$;

alter table produtos enable row level security;
alter table fotos enable row level security;
alter table variacoes enable row level security;
alter table kits enable row level security;
alter table kit_opcoes enable row level security;
alter table entregas enable row level security;
alter table pedidos enable row level security;
alter table pedido_itens enable row level security;
alter table movimentos_estoque enable row level security;
create policy "vitrine" on produtos for select using (ativo);
create policy "vitrine" on fotos for select using (exists (select 1 from produtos p where p.id = produto_id and p.ativo));
create policy "vitrine" on variacoes for select using (exists (select 1 from produtos p where p.id = produto_id and p.ativo));
create policy "vitrine" on kits for select using (ativo);
create policy "vitrine" on kit_opcoes for select using (true);
create policy "vitrine" on entregas for select using (ativo);
-- Pedidos, itens e movimentos não têm política pública: só o servidor (service role) lê e grava.
revoke execute on function criar_pedido(jsonb,jsonb,jsonb,text,jsonb,int), confirmar_pagamento(uuid,text,int), liberar_expirados(), mover_estoque(uuid,int,text) from public, anon, authenticated;
grant execute on function criar_pedido(jsonb,jsonb,jsonb,text,jsonb,int), confirmar_pagamento(uuid,text,int), liberar_expirados(), mover_estoque(uuid,int,text) to service_role;
