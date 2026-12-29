# 06. Pagamento

Provedor padrão: Mercado Pago. Se a cliente escolher InfinitePay, adapte atrás da mesma interface (`criarPagamento`, `consultarPagamento`, `validarAviso`).

- Leia a documentação oficial atual antes de escrever código. Compare Checkout Pro e Checkout Transparente e me recomende um, com o motivo.
- Pix e cartão. Prazo do pagamento igual ao prazo da reserva.
- Webhook: valide a assinatura, consulte o pagamento na API, confira o valor e chame `confirmar_pagamento`. Responda com sucesso a avisos repetidos.
- Trate `pago_sem_estoque`: avise a loja para devolver o dinheiro ou combinar a troca.
- Tarefa agendada chamando `liberar_expirados`, protegida por segredo. Veja se o plano da Vercel permite a frequência; se não, use o agendador do Supabase.
- Trabalhe só com credenciais de teste. Eu coloco as de produção.

Pronto quando: um Pix de teste e um cartão de teste baixam o estoque uma única vez, mesmo com o webhook reenviado.
