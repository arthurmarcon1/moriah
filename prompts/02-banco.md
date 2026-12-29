# 02. Banco e estoque

Configure o Supabase a partir de `supabase/schema.sql`.

- Transforme o arquivo na primeira migração. Leia tudo antes e me avise se discordar de algo, sem mudar por conta própria.
- Crie clientes separados para navegador (chave pública) e servidor (`service_role`).
- Gere os tipos TypeScript do banco.
- Crie um seed com as peças de `docs/03-catalogo.md`, com as fotos de `prototipo/img/`. Seed só para desenvolvimento.
- Testes automáticos das funções, com pelo menos: última peça disputada por dois pedidos ao mesmo tempo (duas conexões), pagamento confirmado duas vezes, valor pago menor que o total, reserva expirada, pagamento após expirar sem estoque, venda no balcão de peça reservada e kit com peça errada.

Pronto quando: todos os testes passam e o estoque nunca fica negativo.
