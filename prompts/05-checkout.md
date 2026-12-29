# 05. Fechamento do pedido

- Formulário com nome, e-mail, telefone, entrega e endereço quando necessário, com validação no navegador e no servidor.
- Entregas vindas da tabela `entregas`.
- O servidor chama `criar_pedido`. Trate `SEM_ESTOQUE` mostrando qual peça saiu e mantendo o resto da sacola.
- Página do pedido em um link com código difícil de adivinhar, sem expor dados de outras pessoas.
- Limite de tentativas por visitante, para ninguém travar o estoque criando pedidos sem pagar.

Pronto quando: o pedido é criado, a peça fica reservada e volta à vitrine depois do prazo.
