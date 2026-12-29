# Moriah: regras do projeto

Loja virtual da Moriah, moda cristã em Santa Maria/RS. O pedido da cliente: a pessoa compra na hora, sem depender de atendimento, e a venda baixa o estoque sozinha.

## Leia antes de começar
- `docs/01-escopo.md`: o que entra e o que não entra
- `docs/02-identidade-visual.md`: cores, tipografia e regras de layout
- `docs/03-catalogo.md`: peças, e quais preços são de exemplo
- `docs/04-perguntas-cliente.md`: o que ainda não foi confirmado
- `prototipo/`: referência visual e de fluxo aprovada. Reproduza o visual, não o código.

## Stack
Next.js (App Router) com TypeScript, Supabase (banco, login do painel e fotos) e Vercel. CSS com variáveis da marca. Antes de instalar algo, confira a versão estável atual e a documentação oficial.

## Regras de estoque e pagamento (não negociáveis)
1. Disponível = `estoque - reservado`. Estoque só muda pelas funções do `supabase/schema.sql`.
2. Preço, frete e total são calculados no servidor. Nunca confie em valor vindo do navegador.
3. O pedido só vira "pago" pelo webhook, depois de consultar o pagamento na API do provedor. A página de retorno não confirma nada.
4. O webhook pode chegar repetido ou fora de ordem. O resultado tem que ser o mesmo.
5. Dados de cartão nunca passam pelo nosso servidor.
6. A chave `service_role` e os tokens do provedor ficam só no servidor. Nada de segredo com prefixo `NEXT_PUBLIC_` nem no Git.
7. O painel exige login, e toda rota do painel confere a permissão no servidor.

## Regras de design
- Raio máximo de 8px. Sem glassmorphism, sem texto em degradê, sem cara de SaaS genérico.
- Celular primeiro (390px), sem rolagem lateral, toque mínimo de 44px.
- Títulos em Playfair Display com uma palavra em itálico, como nas artes da marca. Textos em Montserrat.

## Conteúdo
- Não invente endereço, horário, CNPJ, depoimento, prazo ou política. Se faltar, deixe um marcador visível e avise.
- Peça com preço de exemplo não pode ser publicada como ativa.
- Textos em português do Brasil, simples e diretos.

## Forma de trabalho
- Uma etapa de `prompts/` por vez. Não adiante a próxima.
- Ao terminar: rode lint, checagem de tipos, testes e build; confira a tela em 390px e 1280px; resuma o que mudou e sugira a mensagem de commit. Só faça commit quando eu pedir.
