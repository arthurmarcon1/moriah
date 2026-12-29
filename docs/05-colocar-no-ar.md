# Colocar no ar

## 1. Supabase
1. Crie o projeto (região São Paulo) e rode `npx supabase login`, `npx supabase link` e `npx supabase db push`. Isso aplica `supabase/migrations/`. **Não rode `supabase/seed.sql` em produção**: as quantidades e entregas são de exemplo.
2. Em Database > Cron Jobs, confira se existe `liberar-expirados`. É ele que devolve à vitrine a peça não paga.
3. Em Authentication, desligue o cadastro aberto e crie o usuário da dona da loja, com e-mail confirmado.
4. Cadastre as entregas reais na tabela `entregas`. A retirada precisa ter o id `retirada`; qualquer outro id pede endereço. O kit fica em `kits` e `kit_opcoes`.

## 2. Mercado Pago
1. Crie a aplicação com Checkout Pro e copie o Access Token.
2. Em Webhooks, use `https://SEU-DOMINIO/api/pagamento/aviso`, evento **Pagamentos**, e copie a assinatura secreta.
3. Pagamento feito com credencial de teste não dispara webhook. Use o botão "Simular" do painel deles e, no fim, uma compra real de valor baixo.

Escolhemos o Checkout Pro porque Pix e cartão acontecem na página do Mercado Pago: nenhum dado de cartão passa pelo nosso site. O Checkout Transparente deixa a pessoa no site, mas dá mais trabalho e mais responsabilidade.

## 3. E-mails
Crie a conta no Resend, verifique o domínio com os registros DNS que eles mostram e preencha `RESEND_API_KEY`, `EMAIL_REMETENTE` (ex.: `Moriah <pedidos@dominio>`) e `EMAIL_LOJA`. Sem isso, os avisos ficam guardados na fila.

## 4. Vercel
Importe o repositório e preencha as variáveis de `.env.example`. A tarefa `/api/tarefas` reenvia e-mails que falharam uma vez por dia; no plano Pro dá para trocar em `vercel.json` por `*/10 * * * *`.

## 5. Antes de abrir
- [ ] Preencher `src/lib/loja.ts` (CNPJ, endereço, horário, trocas). O que faltar aparece como marcador amarelo no site.
- [ ] Aprovar os textos de `/trocas` e `/privacidade`; depois, tirar o marcador de aprovação de `privacidade/page.tsx`
- [ ] Fotos originais, sem etiqueta, e autorização de imagem das modelos
- [ ] Logo original
- [ ] Preços e quantidades reais cadastrados pelo painel
- [ ] Definir `PARCELAS_MAX`
- [ ] Compra real de valor baixo: o estoque baixa, os e-mails chegam, e o dinheiro é devolvido no Mercado Pago
- [ ] `LOJA_PUBLICADA=1`, para o Google poder indexar

## Cópia de segurança
O Supabase Pro guarda cópias diárias por 7 dias. No plano gratuito, rode `npx supabase db dump --data-only -f copia.sql` com frequência e guarde fora do repositório, porque tem dados de clientes.
