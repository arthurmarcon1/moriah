-- criar_pedido insere os itens antes de travar as variações. A chave estrangeira já segura uma trava leve,
-- e dois pedidos simultâneos da mesma peça se bloqueiam (erro 40P01), mesmo havendo estoque.
-- Esta função trava as peças primeiro, sempre na mesma ordem, e só então chama criar_pedido, que continua intacta.
create function criar_pedido_em_ordem(p_itens jsonb, p_kits jsonb, p_cliente jsonb, p_entrega text, p_endereco jsonb, p_minutos int default 30)
returns table (pedido_id uuid, pedido_numero bigint, total int)
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from variacoes v where v.id in (
    select (x->>'variacao_id')::uuid from jsonb_array_elements(coalesce(p_itens, '[]')) x
    union select t::uuid from jsonb_array_elements(coalesce(p_kits, '[]')) k, jsonb_array_elements_text(k->'variacoes') t
  ) order by v.id for update;
  return query select * from criar_pedido(p_itens, p_kits, p_cliente, p_entrega, p_endereco, p_minutos);
end $$;
revoke execute on function criar_pedido_em_ordem(jsonb,jsonb,jsonb,text,jsonb,int) from public, anon, authenticated;
grant execute on function criar_pedido_em_ordem(jsonb,jsonb,jsonb,text,jsonb,int) to service_role;
